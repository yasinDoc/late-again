import { reddit } from '@devvit/web/server';
import { bossById, dailyFor, todayKey } from '../../shared/game';

export const createPost = async () => {
  const boss = bossById(dailyFor(todayKey()).bossId);
  return await reddit.submitCustomPost({
    title: `MEMO: Why were you late? (${boss.name} is waiting)`,
  });
};
