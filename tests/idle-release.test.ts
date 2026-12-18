import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { releaseWhenIdle } from '../src/lib/workers/idleRelease';
import type { Call, WorkerClient } from '../src/lib/workers/protocol';

type Proto = { work: Call<object, string> };

/** A client whose calls stay open until `finish` is called. */
function fakeClient() {
  const open: Array<() => void> = [];
  let running = false;
  const client = {
    request: vi.fn(() => {
      running = true;
      return new Promise<string>((resolve) => open.push(() => resolve('done')));
    }),
    restart: vi.fn(() => {
      running = false;
    }),
    get running() {
      return running;
    },
  } as unknown as WorkerClient<Proto>;
  return { client, finish: async () => open.shift()?.() };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('releaseWhenIdle', () => {
  it('stops the worker once it was idle for the given time', async () => {
    const { client, finish } = fakeClient();
    const onRelease = vi.fn();
    const wrapped = releaseWhenIdle(client, { idleMs: 1000, onRelease });
    const reply = wrapped.request('work', {});
    await finish();
    await expect(reply).resolves.toBe('done');
    await vi.advanceTimersByTimeAsync(999);
    expect(client.restart).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(client.restart).toHaveBeenCalledWith('idle');
    expect(onRelease).toHaveBeenCalledOnce();
  });

  it('never fires while a call is still running, and each call resets the timer', async () => {
    const { client, finish } = fakeClient();
    const wrapped = releaseWhenIdle(client, { idleMs: 1000 });
    void wrapped.request('work', {});
    await vi.advanceTimersByTimeAsync(5000);
    expect(client.restart).not.toHaveBeenCalled();
    await finish();
    await vi.advanceTimersByTimeAsync(800);
    void wrapped.request('work', {});
    await finish();
    await vi.advanceTimersByTimeAsync(800);
    expect(client.restart).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(200);
    expect(client.restart).toHaveBeenCalledOnce();
  });

  it('does nothing when the worker is already gone', async () => {
    const { client, finish } = fakeClient();
    const wrapped = releaseWhenIdle(client, { idleMs: 1000 });
    void wrapped.request('work', {});
    await finish();
    wrapped.restart('unloaded');
    await vi.advanceTimersByTimeAsync(2000);
    expect(client.restart).toHaveBeenCalledOnce();
    expect(client.restart).toHaveBeenCalledWith('unloaded');
  });
});
