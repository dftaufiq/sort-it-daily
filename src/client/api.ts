import type {
  DailyResponse,
  LeaderboardResponse,
  SubmitResponse,
} from '../shared/api';
import {
  buildShareText,
  dateKey,
  getSetForDate,
  scoreOrder,
  shuffledItemNames,
} from '../shared/game';

/**
 * Client-side API wrapper.
 *
 * Inside Reddit, calls go to the Devvit server (/api/*). When the page is
 * opened outside Devvit (plain `vite dev` / `vite preview`), those calls
 * fail and we fall back to a fully local preview using the same shared
 * game logic — handy for UI work, never used in production.
 */

let previewMode = false;

export const isPreviewMode = () => previewMode;

const localDaily = (): DailyResponse => {
  const date = dateKey();
  const set = getSetForDate(date);
  return {
    type: 'daily',
    date,
    setId: set.id,
    title: set.title,
    prompt: set.prompt,
    unit: set.unit,
    items: shuffledItemNames(set, date),
    username: 'preview-player',
    streak: 3,
    alreadyPlayed: false,
  };
};

export const fetchDaily = async (): Promise<DailyResponse> => {
  try {
    const res = await fetch('/api/daily');
    if (!res.ok) throw new Error(`daily failed: ${res.status}`);
    return (await res.json()) as DailyResponse;
  } catch {
    previewMode = true;
    return localDaily();
  }
};

export const fetchStoredResult = async (): Promise<SubmitResponse | null> => {
  if (previewMode) return null;
  try {
    const res = await fetch('/api/result');
    if (!res.ok) return null;
    return (await res.json()) as SubmitResponse;
  } catch {
    return null;
  }
};

export const submitOrder = async (
  daily: DailyResponse,
  order: string[]
): Promise<SubmitResponse> => {
  if (!previewMode) {
    try {
      const res = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order }),
      });
      if (!res.ok) throw new Error(`submit failed: ${res.status}`);
      return (await res.json()) as SubmitResponse;
    } catch {
      previewMode = true;
    }
  }

  const set = getSetForDate(daily.date);
  const result = scoreOrder(set, order);
  const streak = daily.streak > 0 ? daily.streak : 1;
  return {
    type: 'submit',
    date: daily.date,
    setId: set.id,
    pairs: result.pairs,
    perfect: result.perfect,
    total: result.total,
    maxScore: 20,
    marks: result.marks,
    shareText: buildShareText(set, daily.date, result, streak),
    correctOrder: set.items.map((item) => ({
      name: item.name,
      display: item.display,
    })),
    streak,
    alreadyPlayed: false,
  };
};

export const fetchLeaderboard = async (): Promise<LeaderboardResponse> => {
  if (!previewMode) {
    try {
      const res = await fetch('/api/leaderboard');
      if (!res.ok) throw new Error(`leaderboard failed: ${res.status}`);
      return (await res.json()) as LeaderboardResponse;
    } catch {
      previewMode = true;
    }
  }
  return {
    type: 'leaderboard',
    date: dateKey(),
    entries: [
      { username: 'preview-player', score: 20 },
      { username: 'daily_sorter', score: 17 },
      { username: 'fact_fan', score: 14 },
    ],
  };
};
