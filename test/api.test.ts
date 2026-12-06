import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { api } from '../src/server/routes/api';
import { ctx, reset } from './fakes/devvit-server';
import { dailyFor, todayKey } from '../src/shared/game';

const dayKey = (offset: number): string =>
  new Date(Date.now() + offset * 86400000).toISOString().slice(0, 10);

const picksFor = (date: string, i = 0) => {
  const d = dailyFor(date);
  return {
    what: d.hand.what[i] as string,
    twist: d.hand.twist[i] as string,
    proof: d.hand.proof[i] as string,
    ask: d.hand.ask[i] as string,
  };
};

const submit = (date: string, picks: unknown) =>
  api.request('/submit', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ date, picks }),
  });

const init = async () => {
  const r = await api.request('/init');
  return { status: r.status, body: (await r.json()) as Record<string, any> };
};

beforeEach(() => reset());

test('init: fresh player has no result, a streak of 0 and a winnable hand', async () => {
  const { status, body } = await init();
  assert.equal(status, 200);
  assert.equal(body.played, null);
  assert.equal(body.streak, 0);
  assert.ok(body.best >= 120);
  assert.equal(body.daily.date, todayKey());
});

test('init: rejects a request with no post context', async () => {
  ctx.postId = undefined;
  assert.equal((await init()).status, 400);
});

test('submit: counts a first pitch, starts a streak, returns it on reload', async () => {
  const r = await submit(todayKey(), picksFor(todayKey()));
  const j = (await r.json()) as Record<string, any>;
  assert.equal(r.status, 200);
  assert.equal(j.streak, 1);
  assert.equal(j.players, 1);
  const after = await init();
  assert.ok(after.body.played);
  assert.equal(after.body.streak, 1);
});

test('submit: a second pitch the same day is refused', async () => {
  assert.equal((await submit(todayKey(), picksFor(todayKey()))).status, 200);
  assert.equal((await submit(todayKey(), picksFor(todayKey(), 1))).status, 409);
});

test('submit: two simultaneous pitches count exactly once', async () => {
  const [a, b] = await Promise.all([
    submit(todayKey(), picksFor(todayKey())),
    submit(todayKey(), picksFor(todayKey(), 1)),
  ]);
  assert.deepEqual([a.status, b.status].sort(), [200, 409]);
  assert.equal((await init()).body.players, 1);
});

test('submit: cards that are not in the day\'s hand are rejected', async () => {
  const bad = { ...picksFor(todayKey()), what: 'nope' };
  assert.equal((await submit(todayKey(), bad)).status, 400);
  assert.equal((await submit(todayKey(), null)).status, 400);
});

test('submit: yesterday\'s hand is accepted within the grace window', async () => {
  const y = dayKey(-1);
  const r = await submit(y, picksFor(y));
  assert.equal(r.status, 200);
});

test('submit: an old date falls back to today and is rejected', async () => {
  const r = await submit('2020-01-01', picksFor(dayKey(-1)));
  assert.equal(r.status, 400);
});

test('streak: consecutive days build, and today\'s read stays correct', async () => {
  assert.equal((await submit(dayKey(-1), picksFor(dayKey(-1)))).status, 200);
  const r = await submit(todayKey(), picksFor(todayKey()));
  assert.equal(((await r.json()) as Record<string, any>).streak, 2);
  assert.equal((await init()).body.streak, 2);
});

test('leaderboard: players are counted and the top list is sorted', async () => {
  await submit(todayKey(), picksFor(todayKey(), 0));
  ctx.userId = 'u2';
  ctx.user = 'bob';
  const r = await submit(todayKey(), picksFor(todayKey(), 1));
  const j = (await r.json()) as { players: number; top: { points: number }[] };
  assert.equal(j.players, 2);
  for (let i = 1; i < j.top.length; i++) {
    assert.ok((j.top[i - 1]?.points ?? 0) >= (j.top[i]?.points ?? 0));
  }
});

test('logged-out viewers can play but nothing is saved', async () => {
  ctx.userId = undefined;
  const r = await submit(todayKey(), picksFor(todayKey()));
  const j = (await r.json()) as Record<string, any>;
  assert.equal(r.status, 200);
  assert.equal(j.streak, 0);
  assert.equal(j.players, 0);
  // and a second logged-out viewer is not blocked by the first
  assert.equal((await submit(todayKey(), picksFor(todayKey()))).status, 200);
});
