import { describe, expect, it } from 'vitest';
import { shelfProgress } from '../src/lib/story/shelfProgress';

const item = { id: 'text-1', questions: [{}, {}, {}] };

describe('reading shelf progress', () => {
  it('counts the answered questions of one text', () => {
    expect(shelfProgress({}, item)).toEqual({ answered: 0, total: 3, done: false });
    expect(shelfProgress({ 'text-1': { 0: true, 2: true } }, item)).toEqual({ answered: 2, total: 3, done: false });
    expect(shelfProgress({ 'text-1': { 0: true, 1: true, 2: true } }, item)).toEqual({
      answered: 3,
      total: 3,
      done: true,
    });
  });

  it('ignores other texts and stale indexes', () => {
    expect(shelfProgress({ 'text-2': { 0: true }, 'text-1': { 1: true, 9: true } }, item)).toEqual({
      answered: 1,
      total: 3,
      done: false,
    });
  });

  it('never calls a text without questions done', () => {
    expect(shelfProgress({}, { id: 'empty', questions: [] })).toEqual({ answered: 0, total: 0, done: false });
  });
});
