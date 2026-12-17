export type NoiseKind = 'clean' | 'cafe' | 'airport' | 'train' | 'construction';

export interface NoiseEnv {
  id: NoiseKind;
  label: { de: string; en: string };
  description: { de: string; en: string };
  /** 0..1, mixed under speech. */
  level: number;
  color: 'brown' | 'pink' | 'white';
  /** Optional lowpass Hz to shape noise. */
  lowpass?: number;
  /** Optional pulsing for construction/train. */
  pulseHz?: number;
  pulseDepth?: number;
}

export interface AccentProfile {
  id: string;
  lang: 'de' | 'en';
  label: { de: string; en: string };
  voiceHints: string[]; // BCP47 prefixes or names to prefer
  rate: number;
  pitch: number;
  tip: { de: string; en: string };
}

export const NOISE_ENVS: NoiseEnv[] = [
  {
    id: 'clean',
    label: { de: 'Ruhig', en: 'Clean' },
    description: { de: 'Keine Hintergrundgeräusche.', en: 'No background noise.' },
    level: 0,
    color: 'brown',
  },
  {
    id: 'cafe',
    label: { de: 'Café', en: 'Cafe' },
    description: { de: 'Leises Stimmengewirr im Hintergrund.', en: 'Low background chatter.' },
    level: 0.08,
    color: 'pink',
    lowpass: 1800,
  },
  {
    id: 'airport',
    label: { de: 'Flughafen', en: 'Airport' },
    description: {
      de: 'Durchsagen, Hall und konstantes Rauschen.',
      en: 'Announcements, reverb-like ambience and constant noise.',
    },
    level: 0.13,
    color: 'white',
    lowpass: 3500,
  },
  {
    id: 'train',
    label: { de: 'Bahnhof / Zug', en: 'Train station' },
    description: { de: 'Rumpeln, Rollen und Durchsagen.', en: 'Rumble, rolling and announcements.' },
    level: 0.16,
    color: 'brown',
    lowpass: 1200,
    pulseHz: 0.8,
    pulseDepth: 0.35,
  },
  {
    id: 'construction',
    label: { de: 'Baustelle', en: 'Construction site' },
    description: { de: 'Unregelmäßige laute Stöße und Dröhnen.', en: 'Irregular loud hits and droning.' },
    level: 0.2,
    color: 'white',
    lowpass: 5000,
    pulseHz: 2.2,
    pulseDepth: 0.7,
  },
];

export const ACCENT_PROFILES: AccentProfile[] = [
  {
    id: 'en-us',
    lang: 'en',
    label: { de: 'US-Englisch', en: 'US English' },
    voiceHints: ['en-US', 'en_US'],
    rate: 0.95,
    pitch: 1,
    tip: { de: 'Klares rhotisches R: das "r" wird ausgesprochen.', en: 'Clear rhotic R: pronounce the "r".' },
  },
  {
    id: 'en-gb',
    lang: 'en',
    label: { de: 'Britisch (RP)', en: 'British (RP)' },
    voiceHints: ['en-GB', 'en_GB'],
    rate: 0.92,
    pitch: 1,
    tip: {
      de: 'Nicht-rhotisch: das "r" am Wortende oft stumm. Klare Vokale.',
      en: 'Non-rhotic: final "r" often silent. Clear vowels.',
    },
  },
  {
    id: 'en-scotland',
    lang: 'en',
    label: { de: 'Schottisch', en: 'Scottish' },
    voiceHints: ['en-GB', 'en_GB'],
    rate: 0.9,
    pitch: 0.98,
    tip: {
      de: 'Gerolltes/trillendes R, andere Vokale ("go" klingt anders), oft direkter Rhythmus.',
      en: 'Rolled/trilled R, different vowels ("go" sounds different), often direct rhythm.',
    },
  },
  {
    id: 'en-india',
    lang: 'en',
    label: { de: 'Indisches Englisch', en: 'Indian English' },
    voiceHints: ['en-IN', 'en_IN'],
    rate: 0.93,
    pitch: 1.02,
    tip: {
      de: 'Silbenbetont statt stress-timed; retroflexes T/D, klare Endkonsonanten.',
      en: 'Syllable-timed rhythm; retroflex T/D, clear final consonants.',
    },
  },
  {
    id: 'en-au',
    lang: 'en',
    label: { de: 'Australisch', en: 'Australian' },
    voiceHints: ['en-AU', 'en_AU'],
    rate: 0.94,
    pitch: 1.03,
    tip: {
      de: 'Steigende Intonation, Diphthonge verschoben ("day" klingt breiter).',
      en: 'Rising intonation, shifted diphthongs ("day" sounds broader).',
    },
  },
  {
    id: 'en-manchester',
    lang: 'en',
    label: { de: 'Britisch (Manchester)', en: 'British (Manchester)' },
    voiceHints: ['en-GB', 'en_GB'],
    rate: 0.91,
    pitch: 0.97,
    tip: {
      de: 'Flache Vokale, "u" oft wie in "book"; schnelles, direktes Sprechen.',
      en: 'Flat vowels, "u" often like in "book"; quick, direct speech.',
    },
  },
  {
    id: 'de-de',
    lang: 'de',
    label: { de: 'Deutsch (Standard)', en: 'German (Standard)' },
    voiceHints: ['de-DE', 'de_DE'],
    rate: 0.95,
    pitch: 1,
    tip: { de: 'Klare Aussprache, -er am Ende oft als [ɐ].', en: 'Clear pronunciation, final -er often [ɐ].' },
  },
  {
    id: 'de-berlin',
    lang: 'de',
    label: { de: 'Berlin', en: 'Berlin' },
    voiceHints: ['de-DE', 'de_DE'],
    rate: 0.97,
    pitch: 1,
    tip: {
      de: 'Oft "ick" statt "ich", "j" statt "g" in manchen Wörtern, direkter Klang.',
      en: 'Often "ick" for "ich", "j" for some "g", direct sound.',
    },
  },
  {
    id: 'de-bavaria',
    lang: 'de',
    label: { de: 'Bayerisch', en: 'Bavarian' },
    voiceHints: ['de-DE', 'de_AT', 'de-AT'],
    rate: 0.9,
    pitch: 0.98,
    tip: {
      de: 'Weichere Konsonanten, andere Vokale, melodischer Rhythmus.',
      en: 'Softer consonants, different vowels, melodic rhythm.',
    },
  },
  {
    id: 'de-swiss',
    lang: 'de',
    label: { de: 'Schweizerdeutsch-nah', en: 'Swiss German influenced' },
    voiceHints: ['de-CH', 'de_CH'],
    rate: 0.88,
    pitch: 1,
    tip: {
      de: 'Klares "ch", rollendes R, langsamer und deutlicher Rhythmus.',
      en: 'Clear "ch", rolled R, slower and clearer rhythm.',
    },
  },
];

export function accentsForLang(lang: string): AccentProfile[] {
  return ACCENT_PROFILES.filter((a) => a.lang === lang);
}

export function envById(id: NoiseKind): NoiseEnv {
  return NOISE_ENVS.find((e) => e.id === id) ?? NOISE_ENVS[0]!;
}

/** Creates a noise AudioNode graph; returns a stop function. */
export function startNoise(ctx: AudioContext, env: NoiseEnv): { stop: () => void } {
  if (env.level <= 0) return { stop: () => {} };
  const duration = 2; // seconds buffer, looped
  const buffer = ctx.createBuffer(1, ctx.sampleRate * duration, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  // simple noise generation: brown/pink/white
  let last = 0;
  for (let i = 0; i < data.length; i++) {
    const white = Math.random() * 2 - 1;
    if (env.color === 'brown') {
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.5;
    } else if (env.color === 'pink') {
      last = 0.98 * last + 0.02 * white;
      data[i] = last * 2;
    } else {
      data[i] = white * 0.6;
    }
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;

  let node: AudioNode = source;
  if (env.lowpass) {
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = env.lowpass;
    node.connect(lp);
    node = lp;
  }
  const gain = ctx.createGain();
  gain.gain.value = env.level;
  node.connect(gain);

  let lfo: OscillatorNode | null = null;
  let lfoGain: GainNode | null = null;
  if (env.pulseHz && env.pulseDepth) {
    lfo = ctx.createOscillator();
    lfoGain = ctx.createGain();
    lfo.frequency.value = env.pulseHz;
    lfoGain.gain.value = env.level * env.pulseDepth;
    gain.gain.value = env.level * (1 - env.pulseDepth * 0.5);
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    lfo.start();
  }

  gain.connect(ctx.destination);
  source.start();
  return {
    stop: () => {
      try {
        source.stop();
      } catch {
        /* nodes may already be stopped */
      }
      try {
        lfo?.stop();
      } catch {
        /* nodes may already be stopped */
      }
      try {
        source.disconnect();
        gain.disconnect();
        lfo?.disconnect();
        lfoGain?.disconnect();
      } catch {
        /* nodes may already be disconnected */
      }
    },
  };
}

export function pickVoice(voices: SpeechSynthesisVoice[], profile: AccentProfile): SpeechSynthesisVoice | null {
  const hints = profile.voiceHints.map((h) => h.toLowerCase());
  for (const hint of hints) {
    const v = voices.find(
      (voice) => voice.lang.toLowerCase().startsWith(hint) || voice.name.toLowerCase().includes(hint),
    );
    if (v) return v;
  }
  return voices.find((v) => v.lang.toLowerCase().startsWith(profile.lang)) ?? voices[0] ?? null;
}
