/*
 * Which TinyASR model pack speaks which app language. TinyASR (Telegram) ships one quantized
 * INT4 model per language group (.tzf.gz, 30-39 MB) that runs on-device in WebAssembly. A pack
 * covers several languages at once; this picks the right pack and the language code the engine
 * needs for the language the learner is studying.
 *
 * Model files come from https://huggingface.co/TelegramMessenger/TinyASR at the revision pinned
 * in tinyAsrFiles.ts (Apache-2.0). `bytes` and `sha256` describe the gzip file as served
 * by Hugging Face; `scripts/tinyasr.ts` checks downloads against them.
 */
import type { Language } from '#lib/data/vocabulary.js';

export type TinyAsrModel = {
  /** The .tzf.gz file name under models/ in the Hugging Face repo. */
  file: string;
  /** The language code passed to tinyasr_file_new (one language per recognition). */
  lang: string;
  /** Size of the gzip model pack in bytes. */
  bytes: number;
  /** SHA-256 of the gzip model pack at the pinned Hugging Face revision. */
  sha256: string;
};

export const TINYASR_MODELS: Record<Language, TinyAsrModel> = {
  de: {
    file: 'fr-de.tzf.gz',
    lang: 'de',
    bytes: 32_274_593,
    sha256: 'bad824503ae2250abab9004e36e863746e540209e01200a2294314e185a6b226',
  },
  en: {
    file: 'en-ru-uk.tzf.gz',
    lang: 'en',
    bytes: 33_400_935,
    sha256: '5215d4e6c90b9c119f1267862d83833ba5b6ea9c28c5df4ebefe4265e26f2f53',
  },
  fr: {
    file: 'fr-de.tzf.gz',
    lang: 'fr',
    bytes: 32_274_593,
    sha256: 'bad824503ae2250abab9004e36e863746e540209e01200a2294314e185a6b226',
  },
  it: {
    file: 'en-es-it-pt.tzf.gz',
    lang: 'it',
    bytes: 32_201_841,
    sha256: '7f2dcfcf16abd076769291aff538afa48ae08697c1ec69b90c7b9896f28b2e20',
  },
  es: {
    file: 'en-es-it-pt.tzf.gz',
    lang: 'es',
    bytes: 32_201_841,
    sha256: '7f2dcfcf16abd076769291aff538afa48ae08697c1ec69b90c7b9896f28b2e20',
  },
  pt: {
    file: 'en-es-it-pt.tzf.gz',
    lang: 'pt',
    bytes: 32_201_841,
    sha256: '7f2dcfcf16abd076769291aff538afa48ae08697c1ec69b90c7b9896f28b2e20',
  },
  uk: {
    file: 'en-ru-uk.tzf.gz',
    lang: 'uk',
    bytes: 33_400_935,
    sha256: '5215d4e6c90b9c119f1267862d83833ba5b6ea9c28c5df4ebefe4265e26f2f53',
  },
  ru: {
    file: 'en-ru-uk.tzf.gz',
    lang: 'ru',
    bytes: 33_400_935,
    sha256: '5215d4e6c90b9c119f1267862d83833ba5b6ea9c28c5df4ebefe4265e26f2f53',
  },
  el: {
    file: 'el.tzf.gz',
    lang: 'el',
    bytes: 35_845_004,
    sha256: 'd3f8672c1908d2bcc34c92ee33b32ea89deea0c0e94559b923d5b4a7f3cc2361',
  },
  ar: {
    file: 'ar.tzf.gz',
    lang: 'ar',
    bytes: 31_288_180,
    sha256: 'ab77dcb6a17fd2b4b0d0ecf1534f6b1147ab28dbabcd6e5a4c4340bdd5eeb4e3',
  },
  fa: {
    file: 'fa.tzf.gz',
    lang: 'fa',
    bytes: 35_815_690,
    sha256: '88dce8f9af55e337f325834222808017fe5764a35e5a8ac52375b4779808e71f',
  },
  ja: {
    file: 'ja.tzf.gz',
    lang: 'ja',
    bytes: 38_764_152,
    sha256: 'a45ae9ceefd835f445129186d305162ee40a2c7603b2c8bd762e4a51cbb303d7',
  },
  zh: {
    file: 'zh.tzf.gz',
    lang: 'zh-Hans',
    bytes: 37_248_428,
    sha256: '533cd1ccf30fc6f4e0308dfa81f80f0323bacc51a927c1850a24e7a8e176bb59',
  },
};

export const TINYASR_LANGUAGES = Object.keys(TINYASR_MODELS) as Language[];

/** The model pack the learner's language needs. */
export function tinyAsrModelFor(language: Language): TinyAsrModel {
  return TINYASR_MODELS[language];
}

/** The pinned metadata for a pack file, so a worker can verify downloads by file name. */
export function tinyAsrModelForFile(file: string): TinyAsrModel | null {
  for (const model of Object.values(TINYASR_MODELS)) if (model.file === file) return model;
  return null;
}

export function tinyAsrLanguageSupported(languages: readonly string[], lang: string): boolean {
  return languages.includes(lang);
}

/** Throws a clear error before tinyasr_file_new when a pack does not contain the app language. */
export function assertTinyAsrLanguage(languages: readonly string[], lang: string, file: string): void {
  if (!tinyAsrLanguageSupported(languages, lang))
    throw new Error(`${file} has no language ${lang} (has ${languages.join(', ') || 'none'})`);
}
