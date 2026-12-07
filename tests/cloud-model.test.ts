import { afterEach, describe, expect, it, vi } from 'vitest';
import { withStorage } from './support/storage';
import { DEFAULT_CLOUD_MODEL } from '../src/lib/conversation/openRouter';

const KEY = 'wordcircle-openrouter-v1';
// A fresh module per test: the opt-in is read from storage once, at import.
async function fresh() {
  vi.resetModules();
  return await import('../src/lib/conversation/cloudModel.svelte');
}
afterEach(() => vi.unstubAllGlobals());

describe('the OpenRouter opt-in', () => {
  it('is off by default', async () => {
    await withStorage({}, async () => {
      const cloudModel = await fresh();
      expect(cloudModel.cloud.mode).toBe('off');
      expect(cloudModel.cloudConfigured()).toBe(false);
      expect(cloudModel.cloudModelFor('de')).toBe(DEFAULT_CLOUD_MODEL);
    });
  });

  it('is configured only with a mode and a key', async () => {
    await withStorage({}, async () => {
      const cloudModel = await fresh();
      cloudModel.setCloudMode('always');
      expect(cloudModel.cloudConfigured()).toBe(false);
      cloudModel.setCloudKey('  sk-or-key  ');
      expect(cloudModel.cloud.apiKey).toBe('sk-or-key');
      expect(cloudModel.cloudConfigured()).toBe(true);
      cloudModel.setCloudMode('off');
      expect(cloudModel.cloudConfigured()).toBe(false);
    });
  });

  it('keeps a model per language, with a default and a wildcard', async () => {
    await withStorage({}, async () => {
      const cloudModel = await fresh();
      expect(cloudModel.cloudModelFor('uk')).toBe(DEFAULT_CLOUD_MODEL);
      cloudModel.setCloudModel('*', 'openrouter/auto');
      expect(cloudModel.cloudModelFor('uk')).toBe('openrouter/auto');
      cloudModel.setCloudModel('uk', 'qwen/qwen3');
      expect(cloudModel.cloudModelFor('uk')).toBe('qwen/qwen3');
      expect(cloudModel.cloudModelFor('de')).toBe('openrouter/auto');
      cloudModel.setCloudModel('uk', '   ');
      expect(cloudModel.cloudModelFor('uk')).toBe('openrouter/auto');
    });
  });

  it('reads what was saved and clears it again', async () => {
    await withStorage({ [KEY]: JSON.stringify({ mode: 'fallback', apiKey: 'k', models: { de: 'm' } }) }, async () => {
      const cloudModel = await fresh();
      expect(cloudModel.cloud.mode).toBe('fallback');
      expect(cloudModel.cloudModelFor('de')).toBe('m');
      cloudModel.clearCloud();
      expect(cloudModel.cloud.mode).toBe('off');
      expect(JSON.parse(localStorage.getItem(KEY)!).apiKey).toBe('');
    });
  });

  it('ignores a broken saved value', async () => {
    await withStorage({ [KEY]: '{not json' }, async () => {
      const cloudModel = await fresh();
      expect(cloudModel.cloud).toMatchObject({ mode: 'off', apiKey: '' });
    });
  });
});
