// In-memory stand-in for `@devvit/web/server`, used by the API tests.
// It implements only the Redis and Reddit calls the app makes.
type Ctx = { postId?: string; userId?: string; user?: string };

export const ctx: Ctx = { postId: 't3_test', userId: 'u1', user: 'alice' };

const kv = new Map<string, string>();
const hashes = new Map<string, Record<string, string>>();
const zsets = new Map<string, Map<string, number>>();

export const reset = (): void => {
  kv.clear();
  hashes.clear();
  zsets.clear();
  ctx.postId = 't3_test';
  ctx.userId = 'u1';
  ctx.user = 'alice';
};

export const context = new Proxy(
  {},
  {
    get: (_t, key) =>
      key === 'postId' ? ctx.postId : key === 'userId' ? ctx.userId : undefined,
  }
) as { postId?: string; userId?: string };

export const reddit = {
  getCurrentUsername: async (): Promise<string | undefined> => ctx.user,
};

export const redis = {
  get: async (k: string): Promise<string | undefined> => kv.get(k),
  set: async (k: string, v: string): Promise<void> => {
    kv.set(k, v);
  },
  del: async (...keys: string[]): Promise<void> => {
    keys.forEach((k) => kv.delete(k));
  },
  incrBy: async (k: string, by: number): Promise<number> => {
    const n = Number(kv.get(k) ?? 0) + by;
    kv.set(k, String(n));
    return n;
  },
  expire: async (): Promise<void> => {},
  hSet: async (k: string, f: Record<string, string>): Promise<number> => {
    hashes.set(k, { ...(hashes.get(k) ?? {}), ...f });
    return Object.keys(f).length;
  },
  hMGet: async (k: string, fields: string[]): Promise<(string | null)[]> =>
    fields.map((f) => hashes.get(k)?.[f] ?? null),
  zAdd: async (
    k: string,
    ...members: { member: string; score: number }[]
  ): Promise<number> => {
    const z = zsets.get(k) ?? new Map<string, number>();
    members.forEach((m) => z.set(m.member, m.score));
    zsets.set(k, z);
    return members.length;
  },
  zCard: async (k: string): Promise<number> => zsets.get(k)?.size ?? 0,
  zRange: async (
    k: string,
    start: number,
    stop: number,
    opts?: { reverse?: boolean }
  ): Promise<{ member: string; score: number }[]> => {
    const rows = [...(zsets.get(k) ?? new Map<string, number>()).entries()]
      .map(([member, score]) => ({ member, score }))
      .sort((a, b) => a.score - b.score);
    if (opts?.reverse) rows.reverse();
    return rows.slice(start, stop + 1);
  },
};
