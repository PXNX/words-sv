/** The accent the browser's voices and recognisers use for a learning language. */
const locales: Record<string, string> = {
  de: 'de-DE',
  en: 'en-US',
  fr: 'fr-FR',
  it: 'it-IT',
  es: 'es-ES',
  pt: 'pt-PT',
  uk: 'uk-UA',
  ru: 'ru-RU',
  el: 'el-GR',
  ar: 'ar-SA',
  fa: 'fa-IR',
  ja: 'ja-JP',
  zh: 'zh-CN',
};

export const speechLocale = (language: string) => locales[language] ?? language;
