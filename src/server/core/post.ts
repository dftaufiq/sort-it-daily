import { reddit } from '@devvit/web/server';
import { dateKey, getSetForDate } from '../../shared/game';

/** Create today's Sort It! post in the subreddit the app is installed in. */
export const createPost = async () => {
  const key = dateKey();
  const set = getSetForDate(key);
  return await reddit.submitCustomPost({
    title: `Sort It! 🧩 ${key} — ${set.title}`,
  });
};
