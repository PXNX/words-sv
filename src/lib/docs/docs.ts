/*
 * The documentation pages the app shows under /docs: a curated list of the repository's markdown
 * files. Deployment notes and agent instructions are internal and deliberately not listed.
 */
export type DocEntry = {
  // URL segment: /docs/<slug>
  slug: string;
  // File under docs/ in the repository.
  file: string;
  title: string;
  summary: string;
};

export const docs: readonly DocEntry[] = [
  {
    slug: 'voice-engines',
    file: 'voice-engines.md',
    title: 'Voice engines',
    summary: 'Every speech engine WordCircle can speak with, what runs on your device and under which licence.',
  },
  {
    slug: 'offline',
    file: 'offline.md',
    title: 'Offline',
    summary: 'What still works without a connection, and what needs one.',
  },
  {
    slug: 'experiments',
    file: 'experiments.md',
    title: 'Experiments',
    summary: 'How WordCircle tests changes on your device, honestly and without analytics.',
  },
  {
    slug: 'rtl',
    file: 'rtl.md',
    title: 'Right-to-left interface',
    summary: 'How the Persian and Arabic interface is wired to read right to left.',
  },
  {
    slug: 'tts-research',
    file: 'tts-research.md',
    title: 'TTS research',
    summary: "The text-to-speech models considered for the cast's voices, and why each was or was not used.",
  },
];

export function docBySlug(slug: string): DocEntry | undefined {
  return docs.find((doc) => doc.slug === slug);
}
