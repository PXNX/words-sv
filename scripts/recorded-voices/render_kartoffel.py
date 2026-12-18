#!/usr/bin/env python3
"""Renders a pre-recorded voice bank with Kartoffel-TinyVoca-v0.4 (German, CC-BY-4.0).

The model runs in PyTorch, not in the browser (only its vocoder has an ONNX export), so its voice
is recorded once here and shipped as MP3s; the app's `kartoffel` engine plays them (see
docs/voice-engines.md, "Pre-recorded engines"). Each story line gets the voice of the character
who says it, chosen by the character's gender and pitch profile from the model's 73 voices, whose
pitch is measured first.

Setup (outside the repo):

    uv venv /tmp/kartoffel && uv pip install --python /tmp/kartoffel/bin/python \\
        torch --index-url https://download.pytorch.org/whl/cpu
    uv pip install --python /tmp/kartoffel/bin/python numpy safetensors soundfile lameenc huggingface_hub
    hf download SebastianBodza/Kartoffel-TinyVoca-v0.4 --local-dir /tmp/kartoffel/model

Usage:

    bun scripts/recorded-voices/extract-lines.ts /tmp/lines.json
    python scripts/recorded-voices/render_kartoffel.py \\
        --repo /tmp/kartoffel/model --version 0.6 --lines /tmp/lines.json \\
        --out static/voices/kartoffel-0.6 [--quality /tmp/quality.json]

--version picks the release (0.4, 0.5 or 0.6; 0.6 loads kartoffel_tinyvoca_v6.py). --quality is a
JSON { voice: CER } from transcribe.ts + a character error rate, so clearer voices are cast first.
--shard i/n renders only every n-th line for parallel runs; run once more without it at the end so
the manifest lists every clip. Existing clips are kept, so an interrupted run resumes (delete the
folder to re-render with other voices).
"""
import argparse
import hashlib
import json
import sys
from pathlib import Path

import lameenc
import numpy as np
import soundfile as sf


def measure_f0(wav, sr):
    """Median fundamental frequency of the voiced frames, by autocorrelation."""
    frame, hop = int(0.04 * sr), int(0.02 * sr)
    found = []
    for start in range(0, max(1, len(wav) - frame), hop):
        segment = wav[start : start + frame]
        if np.sqrt((segment**2).mean()) < 0.02:
            continue
        correlation = np.correlate(segment, segment, 'full')[frame - 1 :]
        low, high = int(sr / 400), int(sr / 60)
        lag = low + int(np.argmax(correlation[low:high]))
        if correlation[lag] > 0.3 * correlation[0]:
            found.append(sr / lag)
    return float(np.median(found)) if found else 0.0


def assign_voices(tts, speakers, probe, quality, measured):
    """A distinct voice per speaker: of their gender, near their pitch, the clearest first.

    `quality` maps a voice to its character error rate (lower is better) as transcribed by
    Whisper; voices without a score count as average. Pitch still decides the band, so a
    character keeps a voice that suits them. `measured` reuses pitches another run measured
    (the models share their speaker set), skipping the slow probe synthesis.
    """
    pitches = dict(measured)
    for voice in tts.voices_list:
        if voice in pitches:
            continue
        wav = np.asarray(tts.synthesize(probe, voice=voice)).squeeze()
        pitches[voice] = measure_f0(wav, tts.sample_rate)
        print(f'  {voice}: {pitches[voice]:.0f} Hz', flush=True)
    # f* and m* name their gender; the s* set is mixed, so its measured pitch decides.
    women = [voice for voice, f0 in pitches.items() if voice[0] == 'f' or (voice[0] == 's' and f0 >= 160)]
    men = [voice for voice, f0 in pitches.items() if voice[0] == 'm' or (voice[0] == 's' and f0 < 160)]
    uses: dict[str, int] = {}
    assigned = {}
    for speaker, profile in speakers.items():
        pool = women if profile['gender'] == 'female' else men
        target = (205 if profile['gender'] == 'female' else 118) * profile['pitch']
        # A clear voice in a fitting pitch band beats a clearer one in the wrong body.
        fitting = [voice for voice in pool if 0.65 <= pitches[voice] / target <= 1.5]
        unused = [voice for voice in (fitting or pool) if voice not in uses]
        candidates = unused or sorted(pool, key=lambda v: uses.get(v, 0))[: max(1, len(pool) // 3)]
        voice = min(candidates, key=lambda v: (quality.get(v, 0.1), abs(np.log(pitches[v] / target))))
        uses[voice] = uses.get(voice, 0) + 1
        assigned[speaker] = voice
    return assigned, pitches


def encode_mp3(wav, sr, bitrate):
    encoder = lameenc.Encoder()
    encoder.set_bit_rate(bitrate)
    encoder.set_in_sample_rate(sr)
    encoder.set_channels(1)
    encoder.set_quality(2)
    pcm = (np.clip(wav, -1, 1) * 32767).astype('<i2').tobytes()
    return bytes(encoder.encode(pcm)) + bytes(encoder.flush())


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--repo', required=True, help='the downloaded Kartoffel-TinyVoca folder')
    parser.add_argument('--version', choices=['0.4', '0.5', '0.6'], default='0.4', help='which release --repo holds')
    parser.add_argument('--lines', required=True, help='JSON from extract-lines.ts')
    parser.add_argument('--out', required=True, help='clip folder, e.g. static/voices/kartoffel-0.6')
    parser.add_argument('--bitrate', type=int, default=32, help='MP3 bitrate in kbps (default 32)')
    parser.add_argument('--quality', help='JSON { voice: CER } to prefer clearer voices (lower is better)')
    parser.add_argument('--pitches', help='JSON { voice: Hz } measured earlier, to skip the probe')
    parser.add_argument('--shard', help='render every n-th line only, e.g. 0/4 for parallel runs')
    parser.add_argument('--only', help='render one speaker only (for a quick check)')
    args = parser.parse_args()

    repo = Path(args.repo)
    sys.path.insert(0, str(repo))
    if args.version == '0.6':
        from kartoffel_tinyvoca_v6 import KartoffelTinyVocaV6 as Model
    else:
        from kartoffel_tinyvoca_v4 import KartoffelTinyVocaV4 as Model

    data = json.loads(Path(args.lines).read_text())
    lines = sorted(data['lines'], key=lambda line: (line['speaker'], line['text']))
    if args.shard:
        index, count = (int(part) for part in args.shard.split('/'))
        lines = [line for at, line in enumerate(lines) if at % count == index]
    if args.only:
        lines = [line for line in lines if line['speaker'] == args.only]
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)

    print('loading the model...', flush=True)
    tts = Model.from_pretrained(str(repo), device='cpu')
    quality = json.loads(Path(args.quality).read_text()) if args.quality else {}
    measured = json.loads(Path(args.pitches).read_text()) if args.pitches else {}
    assigned, pitches = assign_voices(
        tts, data['speakers'], 'Das ist eine kurze Probe, um die Stimmlage zu messen.', quality, measured
    )

    clips = []
    for index, line in enumerate(lines):
        # Content-addressed: a regenerated bank never reuses a name for different audio, so a
        # browser (or service worker) cache can keep clips forever without serving a stale one.
        digest = hashlib.sha1(line['text'].encode()).hexdigest()[:10]
        file = f'{line["speaker"]}-{digest}.mp3'
        path = out / file
        if not path.exists():
            wav = np.asarray(tts.synthesize(line['text'], voice=assigned[line['speaker']])).squeeze()
            path.write_bytes(encode_mp3(wav, tts.sample_rate, args.bitrate))
        clips.append(
            {
                'speaker': line['speaker'],
                'text': line['text'],
                'file': file,
                'voice': assigned[line['speaker']],
                'bytes': path.stat().st_size,
            }
        )
        if index % 50 == 0:
            print(f'{index}/{len(lines)} {file}', flush=True)

    model = f'SebastianBodza/Kartoffel-TinyVoca-v{args.version}'
    manifest = {
        'model': model,
        'licence': 'CC-BY-4.0',
        'attribution': f'Kartoffel-TinyVoca-v{args.version} by Sebastian Bodza (huggingface.co/{model})',
        'sampleRate': tts.sample_rate,
        'voices': assigned,
        'pitchHz': {speaker: round(pitches[voice]) for speaker, voice in assigned.items()},
        'quality': {speaker: round(quality.get(voice, 0), 3) for speaker, voice in assigned.items()},
        'clips': clips,
    }
    (out / 'manifest.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=1))
    total = sum(clip['bytes'] for clip in clips)
    print(f'wrote {len(clips)} clips, {total / 1_000_000:.1f} MB, to {out}', flush=True)


if __name__ == '__main__':
    main()
