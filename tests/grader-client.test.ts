import { beforeEach, describe, expect, it, vi } from 'vitest';

// The model runtime and the LLM grader are heavy and browser-only; this test is about the routing.
const h = vi.hoisted(() => ({
  model: { status: 'idle' as string, device: null as unknown, cached: false },
  usesAi: vi.fn(() => true),
  checkLocalModel: vi.fn(async () => undefined),
  ensureLoaded: vi.fn(async () => true),
  gradeWithLlm: vi.fn(async () => ({
    score: 0.9,
    factors: [],
    verdict: 'high' as const,
    words: 5,
    sentences: 1,
    paragraphs: 1,
    source: 'llm' as const,
    comment: 'from the model',
  })),
}));
vi.mock('#lib/conversation/localModel.svelte.js', () => ({ localModel: h.model, checkLocalModel: h.checkLocalModel }));
vi.mock('#lib/conversation/aiChoice.svelte.js', () => ({ usesAi: h.usesAi }));
vi.mock('#lib/conversation/openRouter.js', () => ({
  isUsageLimitError: (error: unknown) => error instanceof Error && error.message === 'limit',
}));
vi.mock('../src/lib/sentence/llmGrader.js', () => ({
  ensureLlmGraderLoaded: h.ensureLoaded,
  gradeWithLlm: h.gradeWithLlm,
}));

import { grader, graderAvailability, gradesWithAi, runGrade } from '../src/lib/sentence/graderClient.svelte';

const text = 'Ich kaufe heute frisches Brot.';

beforeEach(() => {
  h.model.status = 'idle';
  h.model.device = null;
  h.model.cached = false;
  h.usesAi.mockReturnValue(true);
  h.ensureLoaded.mockResolvedValue(true);
  h.gradeWithLlm.mockClear();
  grader.busy = false;
  grader.notice = '';
});

describe('grader availability', () => {
  it('follows the model and the device', () => {
    expect(graderAvailability()).toBe('checking');
    h.model.status = 'checking';
    expect(graderAvailability()).toBe('checking');
    h.model.status = 'unsupported';
    expect(graderAvailability()).toBe('unsupported');
    h.model.status = 'loading';
    expect(graderAvailability()).toBe('loading');
    h.model.status = 'idle';
    h.model.device = { f16: true };
    expect(graderAvailability()).toBe('missing');
    h.model.cached = true;
    expect(graderAvailability()).toBe('ready');
    h.model.status = 'ready';
    expect(graderAvailability()).toBe('ready');
  });

  it('grades with AI only when it is available and not switched off', () => {
    h.model.status = 'ready';
    expect(gradesWithAi()).toBe(true);
    h.usesAi.mockReturnValue(false);
    expect(gradesWithAi()).toBe(false);
    h.usesAi.mockReturnValue(true);
    h.model.status = 'idle';
    expect(gradesWithAi()).toBe(false);
  });
});

describe('running a grade', () => {
  it('uses the rules when no model is ready', async () => {
    const result = await runGrade(text, 'de', 'short', 'Einkauf');
    expect(result.source).toBe('rules');
    expect(h.gradeWithLlm).not.toHaveBeenCalled();
    expect(grader.busy).toBe(false);
  });

  it('uses the model when it is ready', async () => {
    h.model.status = 'ready';
    const result = await runGrade(text, 'de', 'short', 'Einkauf');
    expect(result.comment).toBe('from the model');
    expect(h.gradeWithLlm).toHaveBeenCalledOnce();
    expect(grader.notice).toBe('');
    expect(grader.busy).toBe(false);
  });

  it('falls back to the rules with a notice when the model cannot load', async () => {
    h.model.status = 'ready';
    h.ensureLoaded.mockResolvedValueOnce(false);
    const result = await runGrade(text, 'de', 'short', 'Einkauf');
    expect(result.source).toBe('rules');
    expect(grader.notice).toBe('failed');
  });

  it('tells a usage limit apart from a failure', async () => {
    h.model.status = 'ready';
    h.gradeWithLlm.mockRejectedValueOnce(new Error('limit'));
    expect((await runGrade(text, 'de', 'short', 'Einkauf')).source).toBe('rules');
    expect(grader.notice).toBe('limit');
    h.gradeWithLlm.mockRejectedValueOnce(new Error('boom'));
    await runGrade(text, 'de', 'short', 'Einkauf');
    expect(grader.notice).toBe('failed');
  });
});
