import type { Language } from '#lib/data/vocabulary.js';
import type { Story } from './stories.js';
import { fillName } from './storyKit.js';
import { textIn } from './storyText.js';

/** A question about a story that was heard; the first option is the right one. */
export type ListenQuestion = { prompt: string; options: string[] };

/**
 * The questions a story asks, for the learner to answer after listening. A saved audio does not keep
 * which details were drawn for it ("the {colour} ball"), so questions about an open detail are left out.
 */
export function listenQuestions(story: Story, language: Language, name: string, most = 5): ListenQuestion[] {
  const read = (text: Parameters<typeof textIn>[0]) => fillName(textIn(text, language), name).trim();
  return story.beats
    .flatMap((beat) => (beat.kind === 'question' ? [beat] : []))
    .map((beat) => ({ prompt: read(beat.prompt), options: [...new Set(beat.options.map(read))] }))
    .filter(
      ({ prompt, options }) => prompt && options.length > 1 && ![prompt, ...options].some((text) => /[{}]/u.test(text)),
    )
    .slice(0, most);
}
