import { answerRun, BEST_RUNS_KEY, EMPTY_RUN, readBestRuns, runStars, type Run } from './run.js';

/**
 * One practice round while it is played. `key` names the exercise its best result is kept for, e.g.
 * `vocab:de:a1`; rounds that cannot be compared (a different length, a free text) leave it out.
 */
export class PlayRun {
  run = $state.raw<Run>(EMPTY_RUN);
  /** Points of the latest answer; `id` changes with every gain, so ScorePop shows each one. */
  gain = $state.raw({ id: 0, points: 0 });
  /** The best result before this round, and whether this round beat it. Set by `finish`. */
  best = $state(0);
  record = $state(false);

  readonly points = $derived(this.run.points);
  readonly combo = $derived(this.run.combo);
  readonly stars = $derived(runStars(this.run));

  /** Books an answer: `true`, `false`, or a share between 0 and 1. Returns the combo after it. */
  answer(share: boolean | number): number {
    const before = this.run.points;
    this.run = answerRun(this.run, Number(share));
    if (this.run.points > before) this.gain = { id: this.gain.id + 1, points: this.run.points - before };
    return this.run.combo;
  }

  /** Ends the round and keeps it if it is the best one so far. The first round is no record yet. */
  finish(key?: string) {
    if (!key) return;
    const all = readBestRuns(localStorage.getItem(BEST_RUNS_KEY));
    this.best = all[key] ?? 0;
    this.record = this.best > 0 && this.run.points > this.best;
    if (this.run.points <= this.best) return;
    try {
      localStorage.setItem(BEST_RUNS_KEY, JSON.stringify({ ...all, [key]: this.run.points }));
    } catch {
      /* No storage: the round still counts on screen. */
    }
  }

  restart() {
    this.run = EMPTY_RUN;
    this.gain = { id: 0, points: 0 };
    this.best = 0;
    this.record = false;
  }
}
