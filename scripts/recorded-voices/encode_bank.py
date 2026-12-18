#!/usr/bin/env python3
"""Encodes a WAV bank written by render_english.ts into the shipped MP3s and its manifest.

    python scripts/recorded-voices/encode_bank.py static/voices/english

Reads <folder>/clips.json (written by render_english.ts, next to .wav files), encodes every WAV
to a 32 kbps mono MP3, removes the WAV and writes manifest.json with each clip's byte size.
Existing MP3s are kept, so an interrupted run resumes.
"""
import json
import sys
from pathlib import Path

import lameenc
import numpy as np
import soundfile as sf

BITRATE = 32


def encode_mp3(wav, sample_rate):
    encoder = lameenc.Encoder()
    encoder.set_bit_rate(BITRATE)
    encoder.set_in_sample_rate(sample_rate)
    encoder.set_channels(1)
    encoder.set_quality(2)
    pcm = (np.clip(wav, -1, 1) * 32767).astype('<i2').tobytes()
    return bytes(encoder.encode(pcm)) + bytes(encoder.flush())


def main():
    folder = Path(sys.argv[1])
    bank = json.loads((folder / 'clips.json').read_text())
    clips = []
    for clip in bank['clips']:
        wav_path = folder / clip['file']
        mp3_path = wav_path.with_suffix('.mp3')
        if not mp3_path.exists():
            wav, sample_rate = sf.read(wav_path)
            mp3_path.write_bytes(encode_mp3(wav, sample_rate))
        wav_path.unlink(missing_ok=True)
        clips.append(
            {
                'speaker': clip['speaker'],
                'text': clip['text'],
                'file': mp3_path.name,
                'voice': clip['voice'],
                'bytes': mp3_path.stat().st_size,
            }
        )
    manifest = {**{key: bank[key] for key in ('model', 'licence', 'sampleRate', 'voices')}, 'clips': clips}
    (folder / 'manifest.json').write_text(json.dumps(manifest, ensure_ascii=False))
    total = sum(clip['bytes'] for clip in clips)
    print(f'encoded {len(clips)} clips, {total / 1_000_000:.1f} MB, to {folder}')


if __name__ == '__main__':
    main()
