import { Hono } from 'hono';
import { context, redis, reddit } from '@devvit/web/server';
import type {
  InitResponse,
  PlayResult,
  SubmitRequest,
  SubmitResponse,
  TopExcuse,
} from '../../shared/api';
import {
  bestPossible,
  bossById,
  dailyFor,
  isValidPicks,
  scoreExcuse,
  todayKey,
} from '../../shared/game';

type ErrorResponse = { status: 'error'; message: string };

export const api = new Hono();

const k = {
  play: (date: string, uid: string) => `play:${date}:${uid}`,
  scores: (date: string) => `scores:${date}`,
  excuses: (date: string) => `excuses:${date}`,
  streak: (uid: string) => `streak:${uid}`,
};

const yesterdayOf = (date: string): string => {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
};

const readStreak = async (uid: string, date: string): Promise<number> => {
  const raw = await redis.get(k.streak(uid));
  if (!raw) return 0;
  const [last, count] = raw.split('|');
  const n = Number(count ?? 0);
  if (last === date || last === yesterdayOf(date)) return n;
  return 0;
};

const bumpStreak = async (uid: string, date: string): Promise<number> => {
  const raw = await redis.get(k.streak(uid));
  let n = 1;
  if (raw) {
    const [last, count] = raw.split('|');
    if (last === date) n = Number(count ?? 1);
    else if (last === yesterdayOf(date)) n = Number(count ?? 0) + 1;
  }
  await redis.set(k.streak(uid), `${date}|${n}`);
  return n;
};

const topExcuses = async (date: string): Promise<TopExcuse[]> => {
  const best = await redis.zRange(k.scores(date), 0, 2, {
    by: 'rank',
    reverse: true,
  });
  if (best.length === 0) return [];
  const rows = await redis.hMGet(
    k.excuses(date),
    best.map((b) => b.member)
  );
  const out: TopExcuse[] = [];
  best.forEach((b, i) => {
    const raw = rows[i];
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as { name: string; sentence: string };
      out.push({ name: parsed.name, sentence: parsed.sentence, points: b.score });
    } catch {
      // ignore malformed row
    }
  });
  return out;
};

api.get('/init', async (c) => {
  const { postId, userId } = context;
  if (!postId) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'postId missing from context' },
      400
    );
  }
  try {
    const date = todayKey();
    const daily = dailyFor(date);
    const uid = userId ?? 'anon';
    const [username, playedRaw, streak, top, players, ytop] = await Promise.all([
      reddit.getCurrentUsername(),
      redis.get(k.play(date, uid)),
      readStreak(uid, date),
      topExcuses(date),
      redis.zCard(k.scores(date)),
      topExcuses(yesterdayOf(date)),
    ]);
    const played = playedRaw ? (JSON.parse(playedRaw) as PlayResult) : null;
    return c.json<InitResponse>({
      type: 'init',
      postId,
      username: username ?? 'anonymous',
      daily,
      streak,
      best: bestPossible(daily),
      played,
      top,
      players,
      yesterday: ytop[0] && ytop[0].points > 0 ? ytop[0] : null,
    });
  } catch (error) {
    console.error('init failed', error);
    return c.json<ErrorResponse>({ status: 'error', message: 'init failed' }, 500);
  }
});

api.post('/submit', async (c) => {
  const { userId } = context;
  const uid = userId ?? 'anon';
  try {
    const body = await c.req.json<SubmitRequest>();
    // Accept the day the player was actually playing, within a one-day grace
    // window, so a pitch started just before midnight UTC still counts.
    const today = todayKey();
    const date =
      body.date === today || body.date === yesterdayOf(today) ? body.date : today;
    const daily = dailyFor(date);
    if (!isValidPicks(daily, body.picks)) {
      return c.json<ErrorResponse>(
        { status: 'error', message: 'invalid picks' },
        400
      );
    }
    // one pitch per day
    const existing = await redis.get(k.play(date, uid));
    if (existing) {
      return c.json<ErrorResponse>(
        { status: 'error', message: 'already pitched today' },
        409
      );
    }
    const score = scoreExcuse(bossById(daily.bossId), body.picks);
    const result: PlayResult = { picks: body.picks, score };
    const username = (await reddit.getCurrentUsername()) ?? 'anonymous';

    await redis.set(k.play(date, uid), JSON.stringify(result));
    await redis.zAdd(k.scores(date), { member: uid, score: score.points });
    await redis.hSet(k.excuses(date), {
      [uid]: JSON.stringify({ name: username, sentence: score.sentence }),
    });
    // daily keys can disappear after two weeks
    await redis.expire(k.play(date, uid), 14 * 24 * 3600);
    await redis.expire(k.scores(date), 14 * 24 * 3600);
    await redis.expire(k.excuses(date), 14 * 24 * 3600);

    const [streak, top, players] = await Promise.all([
      bumpStreak(uid, date),
      topExcuses(date),
      redis.zCard(k.scores(date)),
    ]);
    return c.json<SubmitResponse>({
      type: 'submit',
      result,
      streak,
      top,
      players,
    });
  } catch (error) {
    console.error('submit failed', error);
    return c.json<ErrorResponse>({ status: 'error', message: 'submit failed' }, 500);
  }
});
