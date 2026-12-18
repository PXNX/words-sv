// Small helpers for story text that the pages need at runtime. Kept apart from stories.ts so that
// importing them does not pull the whole story corpus into a page's chunk: the corpus itself is
// only loaded per level (storyCorpus.ts), and everything else imports stories.ts for its types only.
import type { Language } from '#lib/data/vocabulary.js';
import type { Text } from './stories';

/** The text in `language`, or the German original for learners of a language stories are not written in. */
export function textIn(text: Text, language: Language): string {
  return text[language] ?? text.de;
}
