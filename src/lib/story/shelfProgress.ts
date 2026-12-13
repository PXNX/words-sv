/*
 * How far a learner got in one text of the reading shelf: how many of its questions were
 * answered right, and whether the text is finished. Pure, so the shelf can be tested without a DOM.
 */
export function shelfProgress(
  solved: Readonly<Record<string, Record<number, true>>>,
  item: { id: string; questions: readonly unknown[] },
): { answered: number; total: number; done: boolean } {
  const total = item.questions.length;
  // Only indexes the text really has count, so stale saved progress cannot overshoot.
  const answered = Math.min(total, Object.keys(solved[item.id] ?? {}).filter((index) => Number(index) < total).length);
  return { answered, total, done: total > 0 && answered >= total };
}
