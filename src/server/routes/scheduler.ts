import { Hono } from 'hono';
import type { TriggerResponse } from '@devvit/web/shared';
import { context, redis } from '@devvit/web/server';
import { createPost } from '../core/post';
import { dateKey } from '../../shared/game';

/**
 * Scheduler endpoints. Registered in devvit.json under
 * `scheduler.tasks.daily-post` with cron "0 12 * * *" (12:00 UTC daily).
 * Devvit POSTs here once per day per installation; the redis guard makes
 * sure a retry never creates a duplicate post.
 */
export const scheduler = new Hono();

scheduler.post('/daily-post', async (c) => {
  const { subredditName } = context;
  const date = dateKey();
  const guardKey = `sortit:dailypost:${subredditName ?? 'unknown'}:${date}`;

  try {
    const already = await redis.get(guardKey);
    if (already) {
      return c.json<TriggerResponse>(
        { status: 'success', message: `Daily post for ${date} already exists` },
        200
      );
    }

    const post = await createPost();
    await redis.set(guardKey, post.id);

    return c.json<TriggerResponse>(
      {
        status: 'success',
        message: `Created daily post ${post.id} for ${date} in r/${subredditName}`,
      },
      200
    );
  } catch (error) {
    console.error(`Error creating daily post: ${error}`);
    return c.json<TriggerResponse>(
      { status: 'error', message: 'Failed to create daily post' },
      400
    );
  }
});
