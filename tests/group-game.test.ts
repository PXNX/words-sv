import { afterEach, describe, expect, it, vi } from 'vitest';
import { memoryStorage } from './support/storage';
import { groupGame, initGroupGame, leaveGroupGame } from '../src/lib/games/groupGame.svelte';

const KEY = 'wordcircle-group-game-v1';
// Session ids are 32 lowercase hex characters, as the server makes them.
const session = 'ab'.repeat(16);
const playUrl = `http://localhost:5317/wordle?game=wordle&game_session=${session}`;

afterEach(() => {
  groupGame.session = null;
  vi.unstubAllGlobals();
});

describe('the group game of this tab', () => {
  it('reads the session from the Play link and remembers it for the tab', () => {
    const storage = memoryStorage();
    vi.stubGlobal('sessionStorage', storage);
    initGroupGame(new URL(playUrl));
    expect(groupGame.session).toMatchObject({ game: 'wordle', session: session });
    expect(storage.getItem(KEY)).toContain(session);
  });

  it('finds it again after a navigation dropped the query', () => {
    vi.stubGlobal('sessionStorage', memoryStorage({ [KEY]: JSON.stringify({ game: 'wordle', session }) }));
    initGroupGame(new URL('http://localhost:5317/wordle'));
    expect(groupGame.session).toMatchObject({ game: 'wordle', session });
  });

  it('ignores a tampered stored session', () => {
    vi.stubGlobal('sessionStorage', memoryStorage({ [KEY]: JSON.stringify({ game: 'not-a-game', session: 'x' }) }));
    initGroupGame(new URL('http://localhost:5317/wordle'));
    expect(groupGame.session).toBeNull();
  });

  it('is a solo mode again after leaving', () => {
    const storage = memoryStorage();
    vi.stubGlobal('sessionStorage', storage);
    initGroupGame(new URL(playUrl));
    leaveGroupGame();
    expect(groupGame.session).toBeNull();
    expect(storage.getItem(KEY)).toBeNull();
  });
});
