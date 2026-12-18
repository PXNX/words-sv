import { describe, expect, it } from 'vitest';
import { fillName, moodFor, pinnedPlaythrough, withDetails, withWeather } from '../src/lib/story/storyKit';
import type { Story, Text } from '../src/lib/story/stories';

const line = (de: string, mood?: 'happy' | 'sad') => ({
  kind: 'line' as const,
  speaker: 'mia' as const,
  text: { de, en: de } as Text,
  ...(mood ? { mood } : {}),
});

describe('character moods', () => {
  it('reads the feeling from the line', () => {
    expect(moodFor(line('Haha, das ist lustig!'))).toBe('laughing');
    expect(moodFor(line('Ich bin so müde.'))).toBe('sleepy');
    expect(moodFor(line('Das ist inakzeptabel!'))).toBe('angry');
    expect(moodFor(line('Vorsicht, da vorne!'))).toBe('worried');
    expect(moodFor(line('Oh nein, vergessen.'))).toBe('sad');
    expect(moodFor(line('Wow, plötzlich Regen!'))).toBe('surprised');
    expect(moodFor(line('Was ist das?'))).toBe('curious');
    expect(moodFor(line('Danke, super!'))).toBe('happy');
    expect(moodFor(line('Der Tisch steht dort.'))).toBe('neutral');
  });

  it('keeps an explicit mood', () => {
    expect(moodFor(line('Danke, super!', 'sad'))).toBe('sad');
  });
});

describe('names in lines', () => {
  it('puts the learner where {name} stands', () => {
    expect(fillName('Hallo {name}, willkommen!', 'Alex')).toBe('Hallo Alex, willkommen!');
    expect(fillName('Ohne Platzhalter.', 'Alex')).toBe('Ohne Platzhalter.');
  });
});

const story = (overrides: Partial<Story> = {}): Story => ({
  id: 'test-story',
  level: 'a1',
  scene: 'park',
  cast: ['mia'],
  title: { de: 'Der Ball', en: 'The ball' } as Text,
  beats: [
    { kind: 'narration', text: { de: 'Mia kommt in den Park.', en: 'Mia comes to the park.' } as Text },
    line('Der Ball ist {ball}.'),
    {
      kind: 'question',
      prompt: { de: 'Welche Farbe?', en: 'Which colour?' } as Text,
      options: [{ de: '{ball}', en: '{ball}' } as Text, { de: 'grau', en: 'grey' } as Text],
    },
  ],
  ...overrides,
});

describe('details vary per playthrough', () => {
  const details = [
    [
      { words: { ball: { de: 'rot', en: 'red' } as Text }, ball: 'rot' },
      { words: { ball: { de: 'blau', en: 'blue' } as Text }, ball: 'blau' },
    ],
  ];

  it('fills the placeholders with the drawn variant', () => {
    const first = withDetails(story({ details }), () => 0.99);
    expect(first.ball).toBe('rot');
    expect((first.beats[1] as { text: { de: string } }).text.de).toBe('Der Ball ist rot.');
    // A placeholder at the very start is capitalised, as a sentence would be.
    expect((first.beats[2] as { options: Array<{ de: string }> }).options[0]!.de).toBe('Rot');

    const last = withDetails(story({ details }), () => 0);
    expect(last.ball).toBe('blau');
    expect((last.beats[1] as { text: { de: string } }).text.de).toBe('Der Ball ist blau.');
  });

  it('leaves a story without details alone', () => {
    const plain = story();
    expect(withDetails(plain)).toBe(plain);
  });
});

describe('pinned playthrough', () => {
  it('always draws the same details and adds no weather line', () => {
    const details = [
      [{ words: { ball: { de: 'rot', en: 'red' } as Text } }, { words: { ball: { de: 'blau', en: 'blue' } as Text } }],
    ];
    const first = pinnedPlaythrough(story({ details, weathers: ['rainy'] }));
    const second = pinnedPlaythrough(story({ details, weathers: ['rainy'] }));
    expect((first.beats[1] as { text: { de: string } }).text.de).toBe(
      (second.beats[1] as { text: { de: string } }).text.de,
    );
    // One beat fewer than withWeather would add, and every detail is filled.
    expect(first.beats).toHaveLength(3);
    expect(first.beats.some((beat) => 'text' in beat && beat.text.de.includes('{'))).toBe(false);
  });
});

describe('weather per playthrough', () => {
  it('adds a line after the opening and limits it to the story weathers', () => {
    const rainy = withWeather(story({ weathers: ['rainy'] }));
    expect(rainy.weather).toBe('rainy');
    const beat = rainy.beats[1] as { kind: string; sfx?: string; text: { de: string } };
    expect(beat.kind).toBe('narration');
    expect(beat.sfx).toBe('rain');
    expect(beat.text.de).toBe('Es regnet ein bisschen, aber das ist nicht schlimm.');

    // Inside, a sunny day is described as seen from the window, without birdsong on the beach.
    const beach = withWeather(story({ scene: 'beach', weathers: ['sunny'] }));
    expect(beach.weather).toBe('sunny');
    const outside = beach.beats[1] as { sfx?: string; text: { de: string } };
    expect(outside.text.de).toBe('Die Sonne scheint, und der Himmel ist blau.');
    expect(outside.sfx).toBeUndefined();

    const indoor = withWeather(story({ scene: 'factory', weathers: ['sunny'] }));
    expect((indoor.beats[1] as { text: { de: string } }).text.de).toBe('Draußen ist das Wetter schön und klar.');
  });
});
