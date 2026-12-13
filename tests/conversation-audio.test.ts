import { describe, expect, it, vi } from 'vitest';
import { withStorage } from './support/storage';
import {
  CONVERSATION_AUDIO_MODES,
  conversationAudio,
  setConversationAudio,
} from '../src/lib/conversation/conversationAudio.svelte';
import { deviceId, normalizeVocabularyGoal, readDailyGoal, VOCABULARY_GOALS } from '../src/lib/streak/clientStreak';

const KEY = 'wordcircle-conversation-audio-v1';
const DEVICE_KEY = 'wordcircle-streak-device-v1';

describe('conversation audio preference', () => {
  it('offers text, voice and audio to audio, defaulting to voice', async () => {
    expect([...CONVERSATION_AUDIO_MODES]).toEqual(['text', 'voice', 'duplex']);
    await withStorage({}, () => {
      expect(conversationAudio()).toBe('voice');
    });
  });

  it('remembers the choice', async () => {
    await withStorage({}, () => {
      setConversationAudio('duplex');
      expect(conversationAudio()).toBe('duplex');
      expect(localStorage.getItem(KEY)).toBe('duplex');
    });
  });

  it('reads a saved choice and ignores nonsense', async () => {
    for (const [stored, expected] of [
      ['text', 'text'],
      ['loud', 'voice'],
    ] as const) {
      await withStorage({ [KEY]: stored }, async () => {
        vi.resetModules();
        const module = await import('../src/lib/conversation/conversationAudio.svelte');
        expect(module.conversationAudio()).toBe(expected);
      });
    }
  });
});

describe('device id and daily goal', () => {
  it('makes one id per device and keeps it', async () => {
    await withStorage({}, () => {
      const first = deviceId();
      expect(first).toMatch(/^[a-f0-9]{32}$/u);
      expect(deviceId()).toBe(first);
      expect(localStorage.getItem(DEVICE_KEY)).toBe(first);
    });
  });

  it('accepts only the offered goal sizes', async () => {
    expect(normalizeVocabularyGoal(8)).toBe(8);
    expect(normalizeVocabularyGoal('12')).toBe(12);
    expect(normalizeVocabularyGoal(7)).toBe(8);
    expect(normalizeVocabularyGoal(null)).toBe(8);
    for (const goal of VOCABULARY_GOALS) expect(normalizeVocabularyGoal(goal)).toBe(goal);
    await withStorage({ 'wordcircle-daily-goal-v1': '12' }, () => {
      expect(readDailyGoal()).toBe(12);
    });
  });
});
