import { CARDS, CARD_BY_ID, SLOTS, type Card, type SlotId } from './cards';
import { BOSSES, type Boss } from './bosses';

export type Verdict = 'great' | 'ok' | 'meh' | 'fired';

export type Daily = {
  date: string; // YYYY-MM-DD (UTC)
  bossId: string;
  hand: Record<SlotId, string[]>; // card ids, 3 per slot
};

export type Score = {
  believability: number; // 0-10, one decimal
  absurdity: number;
  bonus: number; // extra absurdity points from the boss's soft spot
  points: number;
  survived: boolean;
  verdict: Verdict;
  sentence: string;
};

export type Picks = Record<SlotId, string>;

const HAND_SIZE = 3;

// --- deterministic daily rng -------------------------------------------------
const hashString = (s: string): number => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

const mulberry32 = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const shuffle = <T>(arr: T[], rand: () => number): T[] => {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const a = out[i] as T;
    out[i] = out[j] as T;
    out[j] = a;
  }
  return out;
};

export const todayKey = (now = new Date()): string =>
  now.toISOString().slice(0, 10);

const MIN_BEST = 120;

export const dailyFor = (date: string): Daily => {
  const rand = mulberry32(hashString(`late-again:${date}`));
  const boss = BOSSES[Math.floor(rand() * BOSSES.length)] as Boss;
  let daily: Daily = { date, bossId: boss.id, hand: {} as Daily['hand'] };
  // Re-roll (deterministically) until the hand is fair: there must be at
  // least one excuse that survives the boss with a decent score.
  for (let attempt = 0; attempt < 40; attempt++) {
    const hand = {} as Record<SlotId, string[]>;
    for (const slot of SLOTS) {
      const pool = CARDS.filter((c) => c.slot === slot.id);
      hand[slot.id] = shuffle(pool, rand)
        .slice(0, HAND_SIZE)
        .map((c) => c.id);
    }
    daily = { date, bossId: boss.id, hand };
    if (bestPossible(daily) >= MIN_BEST) break;
  }
  return daily;
};

export const bossById = (id: string): Boss =>
  (BOSSES.find((b) => b.id === id) ?? BOSSES[0]) as Boss;

// --- scoring -----------------------------------------------------------------
const cardsFor = (picks: Partial<Picks>): Card[] => {
  const out: Card[] = [];
  for (const slot of SLOTS) {
    const id = picks[slot.id];
    const card = id ? CARD_BY_ID[id] : undefined;
    if (card) out.push(card);
  }
  return out;
};

const clamp = (n: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, n));

// Believability of whatever has been picked so far (used live by the meter).
export const believability = (boss: Boss, picks: Partial<Picks>): number => {
  const cards = cardsFor(picks);
  if (cards.length === 0) return 10;
  let sum = 0;
  let weights = 0;
  let adjust = 0;
  for (const c of cards) {
    const w = boss.weight?.[c.slot] ?? 1;
    sum += c.b * w;
    weights += w;
    if (boss.like && c.tags?.includes(boss.like.tag)) adjust += boss.like.bel;
    if (boss.hate && c.tags?.includes(boss.hate.tag)) adjust += boss.hate.bel;
  }
  return clamp(sum / weights + adjust, 0, 10);
};

export const sentenceOf = (picks: Partial<Picks>): string => {
  const cards = cardsFor(picks);
  const parts = cards.map((c, i) => {
    const slot = SLOTS[i];
    const lead = slot ? slot.lead : '';
    return `${lead} ${c.text}`.trim();
  });
  if (parts.length === 0) return '';
  return `Sorry I’m late: ${parts.join(', ')}.`;
};

// `best` is the best possible score for the day's hand. When given, the verdict
// is relative to it, so a (near-)perfect pitch always earns the top stamp.
export const scoreExcuse = (boss: Boss, picks: Picks, best?: number): Score => {
  const cards = cardsFor(picks);
  const bel = believability(boss, picks);
  let absurd = 0;
  let bonus = 0;
  for (const c of cards) {
    absurd += c.a;
    if (boss.like && c.tags?.includes(boss.like.tag)) bonus += boss.like.abs;
  }
  const survived = bel >= boss.need;
  const raw = absurd + bonus;
  const points = survived ? Math.round(raw * 10) : 0;
  let verdict: Verdict = 'fired';
  if (survived) {
    if (best !== undefined && best > 0) {
      const pct = points / best;
      verdict = pct >= 0.85 ? 'great' : pct >= 0.5 ? 'ok' : 'meh';
    } else if (raw >= 28) verdict = 'great';
    else if (raw >= 16) verdict = 'ok';
    else verdict = 'meh';
  }
  return {
    believability: Math.round(bel * 10) / 10,
    absurdity: absurd,
    bonus,
    points,
    survived,
    verdict,
    sentence: sentenceOf(picks),
  };
};

export const isValidPicks = (daily: Daily, picks: unknown): picks is Picks => {
  if (typeof picks !== 'object' || picks === null) return false;
  const rec = picks as Record<string, unknown>;
  return SLOTS.every((s) => {
    const v = rec[s.id];
    return typeof v === 'string' && daily.hand[s.id].includes(v);
  });
};

// Best achievable score for the day's hand (81 combos, trivially cheap).
export const bestPossible = (daily: Daily): number => {
  const boss = bossById(daily.bossId);
  let best = 0;
  for (const w of daily.hand.what)
    for (const t of daily.hand.twist)
      for (const p of daily.hand.proof)
        for (const a of daily.hand.ask) {
          const s = scoreExcuse(boss, { what: w, twist: t, proof: p, ask: a });
          if (s.points > best) best = s.points;
        }
  return best;
};

export const verdictStamp = (v: Verdict): string => {
  switch (v) {
    case 'great':
      return 'APPROVED';
    case 'ok':
      return 'NOTED';
    case 'meh':
      return 'SEE ME';
    default:
      return 'TERMINATED';
  }
};

// --- boss reactions ----------------------------------------------------------
const GENERIC_WILD = [
  'Go on. I’m morbidly curious.',
  'Is that a real thing that happens?',
  'I’m writing this down. For reasons.',
  'I have so many questions and no time.',
];
const GENERIC_DULL = [
  'Riveting.',
  'Truly the traffic of our times.',
  'Mm. Yes. Sure.',
  'Wow. Groundbreaking.',
];
const GENERIC_MID = ['Mm-hm.', 'Okay. And?', 'Keep going.', 'Interesting choice.'];

const QUIPS: Record<string, { like?: string[]; hate?: string[] }> = {
  marge: { like: ['Documented. I love documented.', 'A stamp? Be still my heart.'] },
  gus: {
    like: ['A creature! Whiskers just perked up.', 'Poor thing. Was it okay?'],
  },
  ned: { hate: ['Technology. As an excuse. Hm.', 'Have you tried a calendar?'] },
  fenwick: { like: ['Wait, is there food involved?', 'Hang on, I’m getting hungry.'] },
  beatrix: { hate: ['Weather. Please.', 'We all have windows, you know.'] },
  priya: { like: ['Family. See, now we’re talking.'], hate: ['Paperwork? From you?'] },
  oswald: { like: ['Officials, huh. In my day...'] },
};

const pickFrom = (arr: string[], seed: string): string =>
  arr[hashString(seed) % arr.length] as string;

// What the boss says right after you tuck a card into the excuse.
export const reactTo = (boss: Boss, card: Card, seed = ''): string => {
  const q = QUIPS[boss.id];
  const k = `${boss.id}:${card.id}:${seed}`;
  if (boss.like && card.tags?.includes(boss.like.tag) && q?.like) return pickFrom(q.like, k);
  if (boss.hate && card.tags?.includes(boss.hate.tag) && q?.hate) return pickFrom(q.hate, k);
  if (card.a >= 9) return pickFrom(GENERIC_WILD, k);
  if (card.b >= 9) return pickFrom(GENERIC_DULL, k);
  return pickFrom(GENERIC_MID, k);
};

export const rankOf = (points: number, best: number, survived: boolean): string => {
  if (!survived) return 'Recently Unemployed';
  if (best > 0 && points >= best) return 'Perfect Alibi';
  const pct = best > 0 ? points / best : 0;
  if (pct >= 0.85) return 'Silver Tongue';
  if (pct >= 0.6) return 'Smooth Operator';
  if (pct >= 0.35) return 'Improviser';
  return 'Mumbler';
};
