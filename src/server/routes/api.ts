import { Hono } from 'hono';
import { context, redis, reddit } from '@devvit/web/server';
import type {
  DailyResponse,
  ErrorResponse,
  LeaderboardResponse,
  MeResponse,
  SubmitRequest,
  SubmitResponse,
} from '../../shared/api';
import {
  MAX_SCORE,
  buildShareText,
  dateKey,
  getSetForDate,
  previousDateKey,
  scoreOrder,
  shuffledItemNames,
} from '../../shared/game';

/**
 * Sort It! game API.
 *
 * Redis layout (per installation = per subreddit):
 * - `sortit:lb:{subreddit}:{date}`      sorted set, member=username, score=total
 * - `sortit:user:{username}`            hash: lastPlayed, streak, best, plays
 * - `sortit:result:{sub}:{date}:{user}` JSON of the player's SubmitResponse
 * - `sortit:dailypost:{sub}:{date}`     "1" once the daily post exists
 */

export const api = new Hono();

const userKey = (username: string) => `sortit:user:${username}`;
const leaderboardKey = (subreddit: string, date: string) =>
  `sortit:lb:${subreddit}:${date}`;
const resultKey = (subreddit: string, date: string, username: string) =>
  `sortit:result:${subreddit}:${date}:${username}`;

type UserStats = {
  streak: number;
  best: number;
  plays: number;
  lastPlayed: string;
};

const readStats = async (username: string): Promise<UserStats> => {
  const raw = await redis.hGetAll(userKey(username));
  return {
    streak: raw?.streak ? parseInt(raw.streak) : 0,
    best: raw?.best ? parseInt(raw.best) : 0,
    plays: raw?.plays ? parseInt(raw.plays) : 0,
    lastPlayed: raw?.lastPlayed ?? '',
  };
};

const getUsername = async (): Promise<string> =>
  (await reddit.getCurrentUsername()) ?? 'anonymous';

api.get('/daily', async (c) => {
  const { postId, subredditName } = context;
  if (!postId) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'postId is required but missing from context' },
      400
    );
  }

  const date = dateKey();
  const set = getSetForDate(date);
  const username = await getUsername();
  const stats = await readStats(username);
  const existing = subredditName
    ? await redis.get(resultKey(subredditName, date, username))
    : undefined;

  return c.json<DailyResponse>({
    type: 'daily',
    date,
    setId: set.id,
    title: set.title,
    prompt: set.prompt,
    unit: set.unit,
    items: shuffledItemNames(set, date),
    username,
    streak: stats.streak,
    alreadyPlayed: Boolean(existing),
  });
});

api.post('/submit', async (c) => {
  const { postId, subredditName } = context;
  if (!postId || !subredditName) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'postId and subreddit are required' },
      400
    );
  }

  const body = await c.req.json<SubmitRequest>().catch(() => null);
  const order = body?.order;
  if (!Array.isArray(order) || order.length !== 6) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'order must be an array of 6 item names' },
      400
    );
  }

  const date = dateKey();
  const set = getSetForDate(date);
  const validNames = new Set(set.items.map((item) => item.name));
  if (order.some((name) => typeof name !== 'string' || !validNames.has(name))) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'order contains items that are not in today\u2019s set' },
      400
    );
  }

  const username = await getUsername();

  // One scored play per day: replay returns the stored result.
  const stored = await redis.get(resultKey(subredditName, date, username));
  if (stored) {
    const previous = JSON.parse(stored) as SubmitResponse;
    return c.json<SubmitResponse>({ ...previous, alreadyPlayed: true });
  }

  const result = scoreOrder(set, order);
  const stats = await readStats(username);
  const streak =
    stats.lastPlayed === previousDateKey(date)
      ? stats.streak + 1
      : stats.lastPlayed === date
        ? stats.streak
        : 1;

  const response: SubmitResponse = {
    type: 'submit',
    date,
    setId: set.id,
    pairs: result.pairs,
    perfect: result.perfect,
    total: result.total,
    maxScore: MAX_SCORE,
    marks: result.marks,
    shareText: buildShareText(set, date, result, streak),
    correctOrder: set.items.map((item) => ({
      name: item.name,
      display: item.display,
    })),
    streak,
    alreadyPlayed: false,
  };

  await Promise.all([
    redis.set(resultKey(subredditName, date, username), JSON.stringify(response)),
    redis.zAdd(leaderboardKey(subredditName, date), {
      member: username,
      score: result.total,
    }),
    redis.hSet(userKey(username), {
      lastPlayed: date,
      streak: String(streak),
      best: String(Math.max(stats.best, result.total)),
      plays: String(stats.plays + 1),
    }),
  ]);

  return c.json<SubmitResponse>(response);
});

api.get('/result', async (c) => {
  const { subredditName } = context;
  const date = dateKey();
  if (!subredditName) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'subreddit is required' },
      400
    );
  }
  const username = await getUsername();
  const stored = await redis.get(resultKey(subredditName, date, username));
  if (!stored) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'No result recorded for today yet' },
      404
    );
  }
  return c.json<SubmitResponse>(JSON.parse(stored) as SubmitResponse);
});

api.get('/leaderboard', async (c) => {
  const { subredditName } = context;
  const date = dateKey();
  if (!subredditName) {
    return c.json<LeaderboardResponse>({ type: 'leaderboard', date, entries: [] });
  }

  const rows = await redis.zRange(leaderboardKey(subredditName, date), 0, 9, {
    reverse: true,
    by: 'rank',
  });

  return c.json<LeaderboardResponse>({
    type: 'leaderboard',
    date,
    entries: rows.map((row) => ({ username: row.member, score: row.score })),
  });
});

api.get('/me', async (c) => {
  const username = await getUsername();
  const stats = await readStats(username);
  return c.json<MeResponse>({
    type: 'me',
    username,
    streak: stats.streak,
    bestScore: stats.best,
    totalPlays: stats.plays,
    playedToday: stats.lastPlayed === dateKey(),
  });
});
