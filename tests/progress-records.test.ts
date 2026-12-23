import { describe, expect, test } from 'bun:test';
import { recordsFor } from '#lib/progress/records.js';

describe('record shelf', () => {
  const bests = {
    'vocab:de:a1': 80,
    'vocab:de:b1': 120,
    'vocab:en:a1': 300,
    'grammar-fill:de:a1': 60,
    'grammar-topic:de-articles': 140,
    'alltag:de': 100,
    'script:ru:1': 110,
    'something-new:de:a1': 999,
    broken: 5,
  };

  test('keeps the best round of each exercise, highest first', () => {
    expect(recordsFor(bests, 'de')).toEqual([
      { mode: 'grammar', points: 140 },
      { mode: 'vocab', points: 120 },
      { mode: 'alltag', points: 100 },
    ]);
  });

  test('only counts the language being learned', () => {
    expect(recordsFor(bests, 'ru')).toEqual([{ mode: 'script', points: 110 }]);
    expect(recordsFor(bests, 'fr')).toEqual([]);
  });
});
