/*
 * Which TinyASR model pack speaks which app language. TinyASR (Telegram) ships one quantized
 * INT4 model per language group (.tzf.gz, 30-38 MB) that runs on-device in WebAssembly. A pack
 * covers several languages at once; this picks the right pack and the language code the engine
 * needs for the language the learner is studying.
 *
 * Model files come from https://huggingface.co/TelegramMessenger/TinyASR (GPL-3.0).
 */
import type { Language } from '#lib/data/vocabulary.js';

export type TinyAsrModel = {
  /** The .tzf.gz file name under models/ in the Hugging Face repo. */
  file: string;
  /** The language code passed to tinyasr_session_new / tinyasr_file_new. */
  lang: string;
  /** Approximate download size in MB (the model pack only; the VAD and WASM add ~3 MB). */
  mb: number;
};

export const TINYASR_MODELS: Record<Language, TinyAsrModel> = {
  de: { file: 'fr-de.tzf.gz', lang: 'de', mb: 32 },
  en: { file: 'en-ru-uk.tzf.gz', lang: 'en', mb: 33 },
  fr: { file: 'fr-de.tzf.gz', lang: 'fr', mb: 32 },
  it: { file: 'en-es-it-pt.tzf.gz', lang: 'it', mb: 32 },
  es: { file: 'en-es-it-pt.tzf.gz', lang: 'es', mb: 32 },
  pt: { file: 'en-es-it-pt.tzf.gz', lang: 'pt', mb: 32 },
  uk: { file: 'en-ru-uk.tzf.gz', lang: 'uk', mb: 33 },
  ru: { file: 'en-ru-uk.tzf.gz', lang: 'ru', mb: 33 },
  el: { file: 'el.tzf.gz', lang: 'el', mb: 36 },
  ar: { file: 'ar.tzf.gz', lang: 'ar', mb: 31 },
  fa: { file: 'fa.tzf.gz', lang: 'fa', mb: 36 },
  ja: { file: 'ja.tzf.gz', lang: 'ja', mb: 39 },
  zh: { file: 'zh.tzf.gz', lang: 'zh-Hans', mb: 37 },
};

/** The model pack the learner's language needs. */
export function tinyAsrModelFor(language: Language): TinyAsrModel {
  return TINYASR_MODELS[language];
}
