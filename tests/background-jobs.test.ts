import { afterEach, describe, expect, it } from 'vitest';
import {
  backgroundJobs,
  cancelJob,
  cancelJobsExcept,
  detachJob,
  dismissFinishedJobs,
  runJob,
} from '../src/lib/audio/backgroundJobs.svelte';

const job = (key: string) => backgroundJobs.jobs.find((entry) => entry.key === key);

afterEach(() => dismissFinishedJobs());

describe('background jobs', () => {
  it('runs a job, reports progress and keeps its result', async () => {
    const seen: number[] = [];
    const promise = runJob(
      't-run',
      'Label',
      '/vocab',
      async (control) => {
        control.progress({ done: 1, total: 2 });
        control.progress({ done: 2, total: 2 });
        return 'result';
      },
      (progress) => seen.push(progress.done),
    );
    expect(job('t-run')?.status).toBe('running');
    expect(await promise).toBe('result');
    expect(seen).toEqual([1, 2]);
    expect(job('t-run')).toMatchObject({ status: 'done', progress: { done: 2, total: 2 } });
    expect(job('t-run')?.finishedAt).toBeTypeOf('number');
  });

  it('joins the job already running instead of starting a second', async () => {
    let runs = 0;
    let release = () => {};
    const gate = new Promise<void>((resolve) => (release = resolve));
    const first = runJob('t-join', 'Label', '/vocab', async () => {
      runs += 1;
      await gate;
      return 'one';
    });
    const joined = runJob('t-join', 'Label', '/vocab', async () => 'two');
    release();
    expect(await first).toBe('one');
    expect(await joined).toBe('one');
    expect(runs).toBe(1);
  });

  it('a joined job hears the progress so far and the next updates', async () => {
    let report = (_: { done: number; total: number }) => {};
    const running = runJob('t-hear', 'Label', '/vocab', async (control) => {
      report = control.progress;
      await new Promise((r) => setTimeout(r, 0));
      control.progress({ done: 5, total: 5 });
      return 'ok';
    });
    const heard: number[] = [];
    void runJob(
      't-hear',
      'Label',
      '/vocab',
      async () => 'ignored',
      (progress) => heard.push(progress.done),
    );
    report({ done: 2, total: 5 });
    await running;
    expect(heard).toEqual([0, 2, 5]);
  });

  it('cancels at the next checkpoint and stops reporting', async () => {
    let control: { cancelled: () => boolean; progress: (p: { done: number; total: number }) => void } | null = null;
    const promise = runJob('t-cancel', 'Label', '/vocab', async (c) => {
      control = c;
      return 'finished anyway';
    });
    cancelJob('t-cancel');
    expect(job('t-cancel')?.status).toBe('cancelled');
    expect(control!.cancelled()).toBe(true);
    control!.progress({ done: 1, total: 1 });
    expect(job('t-cancel')?.progress).toEqual({ done: 0, total: 0 });
    expect(await promise).toBe('finished anyway');
  });

  it('marks a throwing job as failed', async () => {
    await expect(
      runJob('t-fail', 'Label', '/vocab', async () => {
        throw new Error('boom');
      }),
    ).rejects.toThrow('boom');
    expect(job('t-fail')?.status).toBe('failed');
  });

  it('detaches a listener and dismisses finished jobs', async () => {
    const heard: number[] = [];
    const listener = (progress: { done: number }) => heard.push(progress.done);
    await runJob(
      't-detach',
      'Label',
      '/vocab',
      async (control) => {
        control.progress({ done: 1, total: 1 });
        detachJob('t-detach', listener);
        return 'ok';
      },
      listener,
    );
    // A listener on the job itself hears updates; only a joiner is told the current progress at once.
    expect(heard).toEqual([1]);
    dismissFinishedJobs();
    expect(job('t-detach')).toBeUndefined();
  });

  it('cancels every running job under a prefix except one', () => {
    void runJob('pack-a', 'A', '/vocab', () => new Promise(() => {}));
    void runJob('pack-b', 'B', '/vocab', () => new Promise(() => {}));
    void runJob('pack-keep', 'K', '/vocab', () => new Promise(() => {}));
    cancelJobsExcept('pack-', 'pack-keep');
    expect(job('pack-a')?.status).toBe('cancelled');
    expect(job('pack-b')?.status).toBe('cancelled');
    expect(job('pack-keep')?.status).toBe('running');
  });
});
