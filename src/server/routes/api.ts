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
  claim: (date: string, uid: string) => `claim:${date}:${uid}`,
};

const DAY = 24 * 3600;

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
    const [username, playedRaw, streak, top, players, ytop] = await Promise.all([
      reddit.getCurrentUsername(),
      userId ? redis.get(k.play(date, userId)) : Promise.resolve(undefined),
      userId ? readStreak(userId, date) : Promise.resolve(0),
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
    const score = scoreExcuse(bossById(daily.bossId), body.picks, bestPossible(daily));
    const result: PlayResult = { picks: body.picks, score };

    // Logged-out viewers can play but nothing is saved for them: there is no
    // identity to attach a streak or a one-pitch-a-day limit to.
    if (!userId) {
      return c.json<SubmitResponse>({
        type: 'submit',
        result,
        streak: 0,
        top: await topExcuses(date),
        players: await redis.zCard(k.scores(date)),
      });
    }

    // one pitch per day: the first caller to increment the claim wins, so two
    // simultaneous submits can never both count
    if (await redis.get(k.play(date, userId))) {
      return c.json<ErrorResponse>(
        { status: 'error', message: 'already pitched today' },
        409
      );
    }
    const claim = await redis.incrBy(k.claim(date, userId), 1);
    await redis.expire(k.claim(date, userId), 14 * DAY);
    if (claim !== 1) {
      return c.json<ErrorResponse>(
        { status: 'error', message: 'already pitched today' },
        409
      );
    }

    try {
      const username = (await reddit.getCurrentUsername()) ?? 'anonymous';
      await redis.set(k.play(date, userId), JSON.stringify(result));
      await redis.zAdd(k.scores(date), { member: userId, score: score.points });
      await redis.hSet(k.excuses(date), {
        [userId]: JSON.stringify({ name: username, sentence: score.sentence }),
      });
      // daily keys can disappear after two weeks
      await redis.expire(k.play(date, userId), 14 * DAY);
      await redis.expire(k.scores(date), 14 * DAY);
      await redis.expire(k.excuses(date), 14 * DAY);
    } catch (error) {
      // don't lock the player out of a pitch that was never saved
      await redis.del(k.claim(date, userId));
      throw error;
    }

    const [streak, top, players] = await Promise.all([
      bumpStreak(userId, date),
      topExcuses(date),
      redis.zCard(k.scores(date)),
    ]);
    return c.json<SubmitResponse>({ type: 'submit', result, streak, top, players });
  } catch (error) {
    console.error('submit failed', error);
    return c.json<ErrorResponse>({ status: 'error', message: 'submit failed' }, 500);
  }
});
