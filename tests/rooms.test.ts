import { describe, expect, it } from 'vitest';
import { AWAY_MS, clueHits, createRooms, MAX_ROOMS, ROOM_TTL_MS, type Room } from '../server/_lib/rooms.js';
import { createRoomsEndpoint } from '../server/games/rooms.js';
import {
  CHOOSE_SECONDS,
  cleanCode,
  COUNTDOWN_MS,
  gameSpeaks,
  MAX_PLAYERS,
  MAX_SCORE,
  PERFORM_SECONDS,
  PERFORMER_POINTS,
  RACE_SECONDS,
  REVEAL_SECONDS,
  RoomStateSchema,
  stagePoints,
  stageTurns,
  type RoomGame,
} from '../src/lib/rooms/protocol.js';
import { makeRng } from '../src/lib/circle/engine.js';
import * as v from 'valibot';

/** A set of rooms on a clock the test moves, with players named A, B, C … already inside. */
function table(game: RoomGame = 'wordle', count = 2) {
  const clock = { at: 1_000_000 };
  let tokens = 0;
  const rooms = createRooms({
    now: () => clock.at,
    random: makeRng(7),
    token: () => (tokens += 1).toString(16).padStart(32, '0'),
  });
  const { room, player } = rooms.create({ game, language: 'de', level: 'a1' }, { name: 'A' });
  const players = [player];
  for (let index = 1; index < count; index += 1)
    players.push(rooms.join(room.code, { name: String.fromCharCode(65 + index) }).player);
  /** Everybody's page asks for the state, as it does all the time in play. */
  const poll = (who = players) => {
    for (const entry of who) if (room.players.includes(entry)) rooms.enter(room.code, entry.token);
  };
  /** Moves the clock in steps short enough that the given pages stay present. */
  const wait = (ms: number, who = players) => {
    for (let left = ms; left > 0; left -= 1000) {
      clock.at += Math.min(1000, left);
      poll(who);
    }
  };
  return { clock, rooms, room, players, poll, wait };
}

const performerOf = (room: Room) => room.players.find((player) => player.id === room.turn?.performer)!;
const guessersOf = (room: Room) => room.players.filter((player) => player.id !== room.turn?.performer);
const report = (room: Room, score: number, done = false) => ({
  match: room.match,
  score,
  progress: done ? 1 : 0.5,
  detail: [2, 1, 0],
  done,
});

describe('room codes and limits', () => {
  it('reads a code out of whatever was typed or pasted', () => {
    expect(cleanCode('abc23')).toBe('ABC23');
    expect(cleanCode(' ab c-23 ')).toBe('ABC23');
    expect(cleanCode('https://example.com/play?room=XYZ45&x=1')).toBe('XYZ45');
    expect(cleanCode('ab')).toBe('AB');
    expect(cleanCode('')).toBe('');
  });

  it('offers a game only where its content exists', () => {
    expect(gameSpeaks('scribble', 'de')).toBe(true);
    expect(gameSpeaks('scribble', 'fr')).toBe(false);
    expect(gameSpeaks('circle', 'zh')).toBe(false);
    expect(gameSpeaks('wordle', 'zh')).toBe(true);
  });

  it('seats eight players and frees the seat of somebody who has gone', () => {
    const { clock, rooms, room, players, poll } = table('wordle', MAX_PLAYERS);
    expect(() => rooms.join(room.code, { name: 'late' })).toThrow('room_full');
    clock.at += AWAY_MS + 1;
    poll(players.slice(0, 7));
    const { player } = rooms.join(room.code, { name: 'late' });
    expect(room.players).toHaveLength(MAX_PLAYERS);
    expect(room.players).toContain(player);
    expect(room.players).not.toContain(players[7]);
  });

  it('forgets rooms nobody uses, and refuses new ones when it is full of living ones', () => {
    const { clock, rooms, room } = table();
    clock.at += ROOM_TTL_MS + 1;
    expect(() => rooms.join(room.code, { name: 'B' })).toThrow('unknown_room');
    const settings = { game: 'quiz', language: 'de', level: 'a1' } as const;
    for (let index = 0; index < MAX_ROOMS; index += 1) rooms.create(settings, { name: 'x' });
    expect(rooms.rooms.size).toBe(MAX_ROOMS);
    expect(() => rooms.create(settings, { name: 'x' })).toThrow('busy');
  });

  it('drops a room and the names in it once its time is up, without anybody opening a new one', () => {
    const { clock, rooms } = table();
    clock.at += ROOM_TTL_MS - 1;
    rooms.dropStale();
    expect(rooms.rooms.size).toBe(1);
    clock.at += 2;
    rooms.dropStale();
    expect(rooms.rooms.size).toBe(0);
  });

  it('cleans names and drops an avatar that is not one', () => {
    const { rooms, room } = table();
    const { player } = rooms.join(room.code, { name: `  Ana\n\u202e  ${'x'.repeat(80)}`, avatar: 'nope' });
    expect(player.name.startsWith('Ana x')).toBe(true);
    expect([...player.name]).toHaveLength(24);
    expect(player.avatar).toBeNull();
    expect(rooms.join(room.code, { name: '   ' }).player.name).toBe('?');
  });
});

describe('a race', () => {
  it('needs the host and a second player', () => {
    const { rooms, room, players } = table('wordle', 1);
    expect(() => rooms.start(room, players[0]!)).toThrow('too_few_players');
    const { player } = rooms.join(room.code, { name: 'B' });
    expect(() => rooms.start(room, player)).toThrow('not_host');
    rooms.start(room, players[0]!);
    expect(room.phase).toBe('playing');
    expect(() => rooms.start(room, players[0]!)).toThrow('wrong_phase');
  });

  it('starts everybody on the same seed after the countdown and ends once all are done', () => {
    const { rooms, room, players, wait, clock } = table('anagram', 3);
    rooms.start(room, players[0]!);
    expect(room.startsAt - clock.at).toBe(COUNTDOWN_MS);
    const seeds = players.map((player) => rooms.view(room, player).seed);
    expect(new Set(seeds).size).toBe(1);
    // Nobody can score during the countdown.
    rooms.progress(room, players[0]!, report(room, 500, true));
    expect(players[0]!.score).toBe(0);
    wait(COUNTDOWN_MS);
    rooms.progress(room, players[0]!, report(room, 300, true));
    wait(1000);
    rooms.progress(room, players[1]!, report(room, 500, true));
    expect(room.phase).toBe('playing');
    rooms.progress(room, players[2]!, report(room, 300, true));
    expect(room.phase).toBe('result');
    // Same score: the earlier finish is ahead.
    expect(room.ranking).toEqual([players[1]!.id, players[0]!.id, players[2]!.id]);
    expect(players.map((player) => player.wins)).toEqual([0, 1, 0]);
  });

  it('counts a tie at the top, or a match without points, as nobody’s win', () => {
    const play = (scores: number[]) => {
      const { rooms, room, players, wait } = table('anagram', scores.length);
      rooms.start(room, players[0]!);
      wait(COUNTDOWN_MS);
      scores.forEach((score, at) => rooms.progress(room, players[at]!, report(room, score, true)));
      return players.map((player) => player.wins);
    };
    expect(play([300, 100, 300])).toEqual([0, 0, 0]);
    expect(play([0, 0])).toEqual([0, 0]);
    // A tie further down takes nothing from the winner.
    expect(play([100, 300, 100])).toEqual([0, 1, 0]);
  });

  it('ends when the time is up, counting a last report that was on its way', () => {
    const { rooms, room, players, wait } = table('quiz');
    rooms.start(room, players[0]!);
    wait(COUNTDOWN_MS + RACE_SECONDS.quiz * 1000);
    expect(room.phase).toBe('playing');
    rooms.progress(room, players[1]!, report(room, 700));
    wait(3000);
    expect(room.phase).toBe('result');
    expect(room.ranking[0]).toBe(players[1]!.id);
    // Nothing changes a finished match, and a report of it does not reach the next one.
    const late = report(room, 5000, true);
    rooms.progress(room, players[0]!, late);
    expect(players[0]!.score).toBe(0);
    rooms.start(room, players[0]!);
    wait(COUNTDOWN_MS);
    rooms.progress(room, players[0]!, late);
    expect(players[0]!.score).toBe(0);
    expect(players[1]!.score).toBe(0);
  });

  it('keeps scores inside what a match can reach', () => {
    const { rooms, room, players, wait } = table('pairs');
    rooms.start(room, players[0]!);
    wait(COUNTDOWN_MS);
    rooms.progress(room, players[0]!, { ...report(room, 1e9), progress: 7 });
    expect(players[0]).toMatchObject({ score: MAX_SCORE, progress: 1 });
    rooms.progress(room, players[0]!, { ...report(room, -5), progress: -1 });
    expect(players[0]).toMatchObject({ score: 0, progress: 0 });
  });

  it('does not wait for somebody who closed the page, and lets a latecomer watch', () => {
    const { rooms, room, players, wait } = table('wordle', 3);
    rooms.start(room, players[0]!);
    wait(COUNTDOWN_MS);
    const { player: late } = rooms.join(room.code, { name: 'late' });
    expect(late.playing).toBe(false);
    rooms.progress(room, late, report(room, 900, true));
    expect(late.score).toBe(0);
    rooms.progress(room, players[0]!, report(room, 400, true));
    rooms.progress(room, players[1]!, report(room, 200, true));
    expect(room.phase).toBe('playing');
    wait(AWAY_MS + 1000, [players[0]!, players[1]!, late]);
    expect(room.phase).toBe('result');
    expect(room.ranking).not.toContain(late.id);
  });

  it('gives a reloaded page its seat and points back, and passes the host on when they go', () => {
    const { rooms, room, players, wait } = table('hangman', 3);
    rooms.start(room, players[0]!);
    wait(COUNTDOWN_MS);
    rooms.progress(room, players[1]!, report(room, 250));
    const back = rooms.join(room.code, { name: 'B2', token: players[1]!.token });
    expect(back.player).toBe(players[1]);
    expect(back.player).toMatchObject({ name: 'B2', score: 250, playing: true });
    wait(AWAY_MS + 1000, players.slice(1));
    expect(room.host).toBe(players[1]!.id);
    expect(rooms.view(room, players[1]!).players[0]!.away).toBe(true);
    rooms.leave(room, players[1]!);
    expect(room.host).toBe(players[2]!.id);
    rooms.leave(room, players[0]!);
    rooms.leave(room, players[2]!);
    expect(rooms.rooms.has(room.code)).toBe(false);
  });

  it('only changes the game between matches', () => {
    const { rooms, room, players } = table('wordle');
    const quiz = { game: 'quiz', language: 'en', level: 'b1' } as const;
    expect(() => rooms.configure(room, players[1]!, quiz)).toThrow('not_host');
    rooms.configure(room, players[0]!, quiz);
    expect(room).toMatchObject(quiz);
    rooms.start(room, players[0]!);
    expect(() => rooms.configure(room, players[0]!, quiz)).toThrow('wrong_phase');
  });
});

describe('a stage', () => {
  function onStage(game: 'scribble' | 'taboo' = 'scribble', count = 3) {
    const setup = table(game, count);
    setup.rooms.start(setup.room, setup.players[0]!);
    setup.wait(COUNTDOWN_MS);
    return setup;
  }

  it('pays early guesses more', () => {
    expect(stagePoints(80, 80)).toBe(100);
    expect(stagePoints(40, 80)).toBe(75);
    expect(stagePoints(0, 80)).toBe(50);
    expect([2, 3, 4, 8].map(stageTurns)).toEqual([4, 6, 4, 8]);
  });

  it('hides the word from the guessers until they have it', () => {
    const { rooms, room } = onStage();
    const performer = performerOf(room);
    const [first, second] = guessersOf(room);
    rooms.choose(room, performer, 'der Apfel', ['apple']);
    expect(rooms.view(room, performer).turn).toMatchObject({ word: 'der Apfel', stage: 'perform' });
    const hidden = rooms.view(room, first!).turn!;
    expect(hidden.word).toBeNull();
    expect(hidden.pattern).toEqual([null, null, null, null, null]);
    expect(rooms.guess(room, first!, 'Birne')).toBe('wrong');
    expect(rooms.guess(room, first!, 'Apfl')).toBe('close');
    expect(rooms.guess(room, first!, 'apfel')).toBe('right');
    // The one who has it sees the word; the other one only that somebody got it.
    expect(rooms.view(room, first!).turn!.word).toBe('der Apfel');
    const seen = rooms.view(room, second!).turn!;
    expect(seen.word).toBeNull();
    expect(seen.guesses.map(({ result, text }) => [result, text])).toEqual([
      ['wrong', 'Birne'],
      ['close', null],
      ['right', null],
    ]);
    expect(JSON.stringify(seen)).not.toMatch(/apfel|apple/iu);
    expect(first!.score).toBe(100);
    expect(performer.score).toBe(PERFORMER_POINTS);
    // Neither the performer nor somebody who already has it can score again.
    expect(rooms.guess(room, first!, 'Apfel')).toBe('none');
    expect(rooms.guess(room, performer, 'Apfel')).toBe('none');
    expect(rooms.guess(room, second!, 'Apfel')).toBe('right');
    expect(room.turn!.stage).toBe('reveal');
  });

  it('gives everybody their turns and then ranks them', () => {
    const { rooms, room, players, wait } = onStage('scribble', 2);
    const performers: number[] = [];
    for (let turn = 0; turn < 4; turn += 1) {
      expect(room.turn).toMatchObject({ index: turn, of: 4, stage: 'choose' });
      performers.push(room.turn!.performer);
      rooms.choose(room, performerOf(room), 'Haus', []);
      rooms.guess(room, guessersOf(room)[0]!, 'Haus');
      expect(room.turn!.stage).toBe('reveal');
      wait(REVEAL_SECONDS * 1000);
    }
    expect(performers.filter((id) => id === players[0]!.id)).toHaveLength(2);
    expect(performers[0]).not.toBe(performers[1]);
    expect(room.phase).toBe('result');
    expect(room.ranking).toHaveLength(2);
  });

  it('skips somebody who does not choose, and reveals a word nobody found', () => {
    const { rooms, room, wait } = onStage();
    const first = room.turn!.performer;
    wait(CHOOSE_SECONDS * 1000);
    expect(room.turn).toMatchObject({ index: 1, stage: 'choose' });
    expect(room.turn!.performer).not.toBe(first);
    rooms.choose(room, performerOf(room), 'Haus', []);
    wait(PERFORM_SECONDS.scribble * 1000);
    expect(room.turn!.stage).toBe('reveal');
    expect(rooms.view(room, guessersOf(room)[0]!).turn!.word).toBe('Haus');
  });

  it('moves on when the performer leaves, and ends when only one is left', () => {
    const { rooms, room } = onStage();
    rooms.choose(room, performerOf(room), 'Haus', []);
    const performer = performerOf(room);
    rooms.leave(room, performer);
    expect(room.turn!.stage).toBe('reveal');
    rooms.leave(room, room.players[0]!);
    expect(room.phase).toBe('result');
  });

  it('sends only the lines that changed, and an undo takes them away', () => {
    const { rooms, room } = onStage();
    const performer = performerOf(room);
    const watcher = guessersOf(room)[0]!;
    rooms.choose(room, performer, 'Haus', []);
    const line = (x: number) => ({ c: '#172a45', s: 4, p: [x, x] });
    rooms.draw(room, performer, 0, 0, [line(1), line(2)]);
    const first = rooms.view(room, watcher, 0).turn!.drawing;
    expect(first).toMatchObject({ count: 2, set: [{ at: 0 }, { at: 1 }] });
    rooms.draw(room, performer, 0, 1, [line(3), line(4)]);
    const second = rooms.view(room, watcher, first.revision).turn!.drawing;
    expect(second.count).toBe(3);
    expect(second.set.map(({ at, line: sent }) => [at, sent.p[0]])).toEqual([
      [1, 3],
      [2, 4],
    ]);
    rooms.draw(room, performer, 0, 1, []);
    expect(rooms.view(room, watcher, second.revision).turn!.drawing).toMatchObject({ count: 1, set: [] });
    expect(() => rooms.draw(room, performer, 0, 5, [line(1)])).toThrow('invalid_request');
    expect(() => rooms.draw(room, performer, 0, 0, [{ c: 'red' }])).toThrow('invalid_request');
    expect(() => rooms.draw(room, watcher, 0, 0, [line(1)])).toThrow('not_your_turn');
    expect(() => rooms.draw(room, performer, 3, 0, [line(1)])).toThrow('wrong_phase');
  });

  it('buzzes a clue that uses the word and never shows it', () => {
    const { rooms, room } = onStage('taboo');
    const performer = performerOf(room);
    const watcher = guessersOf(room)[0]!;
    rooms.choose(room, performer, 'die Wohnung', []);
    performer.score = 50;
    expect(rooms.clue(room, performer, 'Hier schlafe ich')).toBe('sent');
    expect(rooms.clue(room, performer, 'Viele Wohnungen')).toBe('buzz');
    expect(performer.score).toBe(40);
    const seen = rooms.view(room, watcher).turn!;
    expect(seen.clues.map(({ text }) => text)).toEqual(['Hier schlafe ich']);
    expect(seen.buzzes).toBe(1);
    expect(clueHits('猫', 'これは猫です')).toBe(true);
    expect(clueHits('Tag', 'Er sagt es')).toBe(false);
  });
});

describe('waiting for news', () => {
  it('answers at once when the page is behind, and as soon as something happens', async () => {
    const rooms = createRooms();
    const { room, player } = rooms.create({ game: 'quiz', language: 'de', level: 'a1' }, { name: 'A' });
    await rooms.waitForChange(room, room.version - 1);
    let answered = false;
    const waiting = rooms.waitForChange(room, room.version).then(() => (answered = true));
    await Promise.resolve();
    expect(answered).toBe(false);
    rooms.react(room, player, 'clap');
    await waiting;
    expect(room.waiting.size).toBe(0);
    expect(rooms.view(room, player).reactions).toHaveLength(1);
  });
});

describe('the rooms endpoint', () => {
  function endpoint() {
    const handler = createRoomsEndpoint(createRooms());
    return async (body: unknown, method = 'POST') => {
      const answer = { status: 0, body: undefined as unknown };
      await handler(
        { method, body },
        {
          statusCode: 200,
          status(code) {
            answer.status = code;
            return this;
          },
          json(value) {
            answer.body = value;
            return this;
          },
        },
      );
      return answer as { status: number; body: Record<string, unknown> };
    };
  }
  const create = { action: 'create', game: 'quiz', language: 'de', level: 'a1', name: 'A' };

  it('takes two players from the lobby into a match', async () => {
    const call = endpoint();
    const host = await call(create);
    expect(host.status).toBe(200);
    expect(v.safeParse(RoomStateSchema, host.body).success).toBe(true);
    const seat = { code: host.body.code, token: host.body.token };
    const guest = await call({ action: 'join', code: String(seat.code).toLowerCase(), name: 'B' });
    expect(guest.body).toMatchObject({ ok: true, me: 2, phase: 'lobby' });
    // Tokens stay between the server and the page they belong to.
    expect(JSON.stringify(guest.body)).not.toContain(String(seat.token));
    const started = await call({ action: 'start', ...seat });
    expect(started.body).toMatchObject({ phase: 'playing', match: 1 });
    const state = await call({ action: 'state', code: seat.code, token: guest.body.token, version: 0 });
    expect(state.body).toMatchObject({ phase: 'playing', seed: started.body.seed });
  });

  it('refuses what does not belong', async () => {
    const call = endpoint();
    expect((await call({}, 'GET')).status).toBe(405);
    expect((await call({ action: 'dance' })).status).toBe(400);
    expect((await call({ ...create, game: 'chess' })).status).toBe(400);
    expect((await call({ ...create, game: 'scribble', language: 'fr' })).status).toBe(400);
    expect((await call({ action: 'join', code: 'ZZZZZ', name: 'B' })).body.error).toBe('unknown_room');
    const host = await call(create);
    const wrong = await call({ action: 'start', code: host.body.code, token: '0'.repeat(32) });
    expect(wrong).toMatchObject({ status: 404, body: { error: 'unknown_player' } });
  });
});
