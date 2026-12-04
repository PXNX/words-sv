import { describe, expect, it } from 'vitest';
import { HOME_MODES } from '../src/lib/today/homeModes';

describe('learning mode wiring', () => {
  it('registers grammarTopics, shadowing, and listeningLab', () => {
    const byId = new Map(HOME_MODES.map((m) => [m.id, m]));
    expect(byId.get('grammarTopics')).toMatchObject({ href: '/grammar/topics', streak: 'grammar' });
    expect(byId.get('shadowing')).toMatchObject({ href: '/shadowing', streak: 'pronunciation' });
    expect(byId.get('listeningLab')).toMatchObject({ href: '/listening-lab', streak: 'listen' });
    expect(byId.get('speakingPrompts')).toMatchObject({ href: '/speaking', streak: 'pronunciation' });
  });
});
