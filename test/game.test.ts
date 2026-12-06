import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CARDS, SLOTS } from '../src/shared/cards';
import { BOSSES } from '../src/shared/bosses';
import {
  bestPossible,
  bossById,
  dailyFor,
  isValidPicks,
  rankOf,
  reactTo,
  scoreExcuse,
  sentenceOf,
  verdictStamp,
} from '../src/shared/game';

const day = (i: number): string =>
  new Date(Date.UTC(2026, 11, 1 + i)).toISOString().slice(0, 10);

const firstPicks = (d: ReturnType<typeof dailyFor>) => ({
  what: d.hand.what[0] as string,
  twist: d.hand.twist[0] as string,
  proof: d.hand.proof[0] as string,
  ask: d.hand.ask[0] as string,
});

test('cards: unique ids, sane values, enough per slot', () => {
  const ids = new Set(CARDS.map((c) => c.id));
  assert.equal(ids.size, CARDS.length);
  for (const c of CARDS) {
    assert.ok(c.b >= 0 && c.b <= 10, `${c.id} believability`);
    assert.ok(c.a >= 0 && c.a <= 10, `${c.id} absurdity`);
    assert.ok(c.text.length > 3, `${c.id} text`);
  }
  for (const s of SLOTS) {
    assert.ok(CARDS.filter((c) => c.slot === s.id).length >= 12, `${s.id} pool`);
  }
});

test('bosses: unique ids and a rule + all five reactions', () => {
  assert.equal(new Set(BOSSES.map((b) => b.id)).size, BOSSES.length);
  for (const b of BOSSES) {
    assert.ok(b.rule.length > 10);
    for (const k of ['greet', 'great', 'ok', 'meh', 'fired'] as const) {
      assert.ok(b.lines[k].length > 3, `${b.id}.${k}`);
    }
  }
});

test('dailyFor is deterministic and changes by date', () => {
  assert.deepEqual(dailyFor('2026-12-01'), dailyFor('2026-12-01'));
  const bosses = new Set(Array.from({ length: 40 }, (_, i) => dailyFor(day(i)).bossId));
  assert.ok(bosses.size >= 5, 'bosses should rotate');
});

test('every day for a year is fair: hand of 3 per slot, winnable', () => {
  for (let i = 0; i < 365; i++) {
    const d = dailyFor(day(i));
    for (const s of SLOTS) {
      assert.equal(d.hand[s.id].length, 3);
      assert.equal(new Set(d.hand[s.id]).size, 3, 'no duplicate cards in a hand');
    }
    assert.ok(bestPossible(d) >= 120, `${d.date} best possible`);
  }
});

test('isValidPicks only accepts cards from the day\'s hand', () => {
  const d = dailyFor('2026-12-01');
  const ok = firstPicks(d);
  assert.ok(isValidPicks(d, ok));
  assert.ok(!isValidPicks(d, { ...ok, what: 'nope' }));
  assert.ok(!isValidPicks(d, { what: ok.what }));
  assert.ok(!isValidPicks(d, null));
  const other = dailyFor('2026-12-02');
  const foreign = CARDS.find(
    (c) => c.slot === 'what' && !d.hand.what.includes(c.id)
  );
  assert.ok(foreign && other);
  assert.ok(!isValidPicks(d, { ...ok, what: foreign.id }));
});

test('scoreExcuse: fired means zero points, survived means points', () => {
  let sawFired = false;
  let sawSurvived = false;
  for (let i = 0; i < 60; i++) {
    const d = dailyFor(day(i));
    const boss = bossById(d.bossId);
    const s = scoreExcuse(boss, firstPicks(d));
    if (s.survived) {
      sawSurvived = true;
      assert.ok(s.points > 0 || s.absurdity === 0);
      assert.notEqual(s.verdict, 'fired');
    } else {
      sawFired = true;
      assert.equal(s.points, 0);
      assert.equal(s.verdict, 'fired');
    }
    assert.ok(s.believability >= 0 && s.believability <= 10);
  }
  assert.ok(sawFired && sawSurvived, 'both outcomes should occur');
});

test('the best possible pitch earns the top stamp every day, and a fired one never does', () => {
  for (let i = 0; i < 365; i++) {
    const d = dailyFor(day(i));
    const boss = bossById(d.bossId);
    const best = bestPossible(d);
    let top: ReturnType<typeof scoreExcuse> | undefined;
    for (const w of d.hand.what)
      for (const t of d.hand.twist)
        for (const p of d.hand.proof)
          for (const a of d.hand.ask) {
            const s = scoreExcuse(boss, { what: w, twist: t, proof: p, ask: a }, best);
            if (s.points === best) top = s;
            if (!s.survived) assert.equal(s.verdict, 'fired');
          }
    assert.ok(top, `${d.date}: a best pitch exists`);
    assert.equal(top.verdict, 'great', `${d.date}: best pitch is APPROVED`);
  }
});

test('sentenceOf reads as one sentence', () => {
  const d = dailyFor('2026-12-01');
  const t = sentenceOf(firstPicks(d));
  assert.ok(t.startsWith('Sorry I\u2019m late: '));
  assert.ok(t.endsWith('.'));
  assert.equal(sentenceOf({}), '');
});

test('rankOf and verdictStamp cover every outcome', () => {
  assert.equal(rankOf(0, 200, false), 'Recently Unemployed');
  assert.equal(rankOf(200, 200, true), 'Perfect Alibi');
  assert.equal(rankOf(180, 200, true), 'Silver Tongue');
  assert.equal(rankOf(130, 200, true), 'Smooth Operator');
  assert.equal(rankOf(80, 200, true), 'Improviser');
  assert.equal(rankOf(20, 200, true), 'Mumbler');
  assert.equal(verdictStamp('fired'), 'TERMINATED');
  assert.equal(verdictStamp('great'), 'APPROVED');
});

test('reactTo always returns something for every boss and card', () => {
  for (const b of BOSSES) {
    for (const c of CARDS) {
      assert.ok(reactTo(b, c, '1').length > 0);
    }
  }
});
