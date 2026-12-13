import { describe, expect, test, vi } from 'vitest';

const pools: Record<string, string[]> = {};
vi.mock('../src/lib/data/vocabulary.js', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  wordPools: { de: new Proxy({}, { get: (_target, level: string) => pools[level] ?? [] }) },
  wordDefinitions: { de: { WOHNUNG: 'a flat', ZOLL: 'customs', LEID: 'sorrow' } },
}));

const { applyReview } = await import('../src/lib/review/ledger.js');
const { dueLevelWords } = await import('../src/lib/review/dueWords.js');

const NOW = Date.UTC(2026, 9, 26, 9, 0, 0);
const LATER = NOW + 60 * 60 * 1000;

function ledgerWithMisses() {
  let ledger = applyReview({}, 'de', 'Wohnung', false, 'vocab', NOW);
  ledger = applyReview(ledger, 'de', 'Leid', false, 'reading', NOW);
  ledger = applyReview(ledger, 'de', 'Zoll', false, 'vocab', NOW);
  ledger = applyReview(ledger, 'de', 'spät', false, 'grammar', NOW);
  ledger = applyReview(ledger, 'de', 'Haus', false, 'vocab', NOW);
  return ledger;
}

describe('due level words', () => {
  test('counts only due words of the level that the quiz can define', () => {
    pools.a1 = ['WOHNUNG', 'LEID', 'SPÄT', 'HAUS'];
    // ZOLL is outside the level, HAUS has no definition, SPÄT came from grammar without one.
    expect(dueLevelWords('de', 'a1', LATER, ledgerWithMisses()).sort()).toEqual(['LEID', 'WOHNUNG']);
  });

  test('before the level has loaded, word-sourced entries are the estimate', () => {
    pools.a1 = [];
    expect(dueLevelWords('de', 'a1', LATER, ledgerWithMisses()).sort()).toEqual(['HAUS', 'LEID', 'WOHNUNG', 'ZOLL']);
  });
});
