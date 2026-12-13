import { beforeEach, describe, expect, it, vi } from 'vitest';

// The model runtime is heavy and browser-only: the grader only needs its three calls.
const h = vi.hoisted(() => {
  const model = { status: 'ready' as string };
  return {
    model,
    checkLocalModel: vi.fn(async () => undefined),
    loadLocalModel: vi.fn(async () => {
      model.status = 'ready';
    }),
    generateReply: vi.fn(async () => '{"score": 90, "issues": ["article"], "comment": "Gut geschrieben."}'),
  };
});
vi.mock('#lib/conversation/localModel.svelte.js', () => ({
  localModel: h.model,
  checkLocalModel: h.checkLocalModel,
  loadLocalModel: h.loadLocalModel,
  generateReply: h.generateReply,
}));

import { ensureLlmGraderLoaded, gradeWithLlm, llmGraderReady } from '../src/lib/sentence/llmGrader';

beforeEach(() => {
  h.model.status = 'ready';
  h.generateReply.mockClear();
  h.loadLocalModel.mockClear();
});

describe('the language-model grader', () => {
  it('is ready exactly when the model is', async () => {
    expect(await llmGraderReady()).toBe(true);
    h.model.status = 'idle';
    expect(await llmGraderReady()).toBe(false);
  });

  it('loads the model when it can, and gives up when the device cannot run it', async () => {
    h.model.status = 'unsupported';
    expect(await ensureLlmGraderLoaded()).toBe(false);
    expect(h.loadLocalModel).not.toHaveBeenCalled();

    h.model.status = 'idle';
    expect(await ensureLlmGraderLoaded()).toBe(true);
    expect(h.loadLocalModel).toHaveBeenCalledOnce();
  });

  it('turns the model reply into the same result shape as the rules', async () => {
    const result = await gradeWithLlm('Ich kaufe heute frisches Brot.', 'de', 'short', 'Einkauf');
    expect(result.source).toBe('llm');
    expect(result.score).toBeGreaterThan(0.5);
    expect(result.comment).toBe('Gut geschrieben.');
    expect(result.words).toBeGreaterThan(0);
    expect(h.generateReply).toHaveBeenCalledOnce();
  });

  it('falls back to the rule result when the reply cannot be parsed', async () => {
    h.generateReply.mockResolvedValueOnce('no json here');
    const result = await gradeWithLlm('Ich kaufe heute frisches Brot.', 'de', 'short', 'Einkauf');
    expect(result.source).toBe('rules');
    expect(result.score).toBeGreaterThan(0);
  });
});
