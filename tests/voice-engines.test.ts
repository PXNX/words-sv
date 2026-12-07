import { afterEach, describe, expect, it } from 'vitest';
import {
  castEngineVoices,
  deviceAbilities,
  engineFootprint,
  engineFor,
  ownsClipKey,
  setBrowserVoicesUsable,
  setWebGpuUsable,
  speaksLanguage,
  storedVoiceEngine,
  type EngineVoice
} from '../src/lib/voice/engines';

const voice = (id: string, gender: 'female' | 'male'): EngineVoice => ({ id, name: id, gender });
const gpu = { webgpu: true };
const cpu = { webgpu: false };

afterEach(() => {
  setWebGpuUsable(true);
  setBrowserVoicesUsable(true);
});

describe('voice engine settings', () => {
  it('maps a stored value to a current engine', () => {
    expect(storedVoiceEngine(null)).toBe('standard');
    expect(storedVoiceEngine('kokoro')).toBe('kokoro');
    // A retired engine moves to its replacement instead of resetting.
    expect(storedVoiceEngine('voxcpm')).toBe('natural');
    expect(storedVoiceEngine('nonsense')).toBe('standard');
  });

  it('knows which engines key their own clips', () => {
    expect(ownsClipKey('kokoro')).toBe(true);
    expect(ownsClipKey('edge')).toBe(true);
    expect(ownsClipKey('natural')).toBe(false);
    expect(ownsClipKey('standard')).toBe(false);
  });

  it('knows what each engine can speak', () => {
    expect(speaksLanguage('kokoro', 'en')).toBe(true);
    expect(speaksLanguage('kokoro', 'de')).toBe(false);
    expect(speaksLanguage('supertonic3', 'de')).toBe(true);
    expect(speaksLanguage('edge', 'uk')).toBe(true);
  });
});

describe('choosing an engine for this device', () => {
  it('falls back when the engine cannot speak the language', () => {
    expect(engineFor('kokoro', 'de', gpu)).toBe('natural');
  });

  it('keeps an engine that has a WebAssembly path without WebGPU', () => {
    expect(engineFor('kokoro', 'en', cpu)).toBe('kokoro');
  });

  it('leaves the browser engine when it has no voices', () => {
    expect(engineFor('standard', 'de', { webgpu: false, browserVoices: false })).toBe('natural');
    expect(engineFor('standard', 'de', { webgpu: false, browserVoices: true })).toBe('standard');
  });

  it('ends at an engine every device can run', () => {
    for (const chosen of ['kokoro', 'kitten', 'supertonic', 'edge', 'recorded', 'standard', 'natural'] as const) {
      expect(speaksLanguage(engineFor(chosen, 'de', { webgpu: false, browserVoices: false }), 'de')).toBe(true);
    }
  });
});

describe('engine footprints', () => {
  it('gives the WebGPU figures, the wasm ones, or none', () => {
    expect(engineFootprint('kokoro', gpu)).toEqual({ megabytes: 330, memoryMB: 600 });
    expect(engineFootprint('kokoro', cpu)).toEqual({ megabytes: 95, memoryMB: 300 });
    expect(engineFootprint('natural', gpu)).toBeNull();
    expect(engineFootprint('standard', gpu)).toBeNull();
  });
});

describe('casting voices', () => {
  const voices = [voice('f1', 'female'), voice('f2', 'female'), voice('m1', 'male')];

  it('gives each speaker a voice of their gender, none shared while the pool lasts', () => {
    const cast = castEngineVoices([{ id: 'mia', gender: 'female' }, { id: 'tom', gender: 'male' }, { id: 'lilith', gender: 'female' }], voices);
    expect(cast.get('mia')).toBe('f1');
    expect(cast.get('tom')).toBe('m1');
    expect(cast.get('lilith')).toBe('f2');
  });

  it('shares a voice once the pool runs out, and borrows from the other gender', () => {
    const cast = castEngineVoices([{ id: 'a', gender: 'male' }, { id: 'b', gender: 'male' }, { id: 'c', gender: 'female' }], [voice('m1', 'male')]);
    expect(cast.get('a')).toBe('m1');
    expect(cast.get('b')).toBe('m1');
    // No female voice at all: the female speaker borrows the male one.
    expect(cast.get('c')).toBe('m1');
  });
});

describe('device abilities', () => {
  it('follows the startup checks', () => {
    setWebGpuUsable(false);
    setBrowserVoicesUsable(false);
    // Without navigator.gpu there is no WebGPU whatever the check said.
    expect(deviceAbilities()).toEqual({ webgpu: false, browserVoices: false });
    setBrowserVoicesUsable(true);
    expect(deviceAbilities().browserVoices).toBe(true);
  });
});
