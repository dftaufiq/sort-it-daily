/** Request/response types shared between the Sort It! client and server. */

export type ErrorResponse = {
  status: 'error';
  message: string;
};

/** GET /api/daily — today's puzzle. Item values are never sent pre-submit. */
export type DailyResponse = {
  type: 'daily';
  /** UTC date key, e.g. "2026-11-27". */
  date: string;
  setId: string;
  title: string;
  prompt: string;
  unit: string;
  /** The 6 item names in today's deterministic shuffled order. */
  items: string[];
  username: string;
  /** The player's current streak (0 if they have never played). */
  streak: number;
  /** True if the player already submitted a score today. */
  alreadyPlayed: boolean;
};

/** POST /api/submit — body: the player's ordering, largest first. */
export type SubmitRequest = {
  order: string[];
};

export type RevealItem = {
  name: string;
  display: string;
};

/** POST /api/submit — response. Also returned when alreadyPlayed. */
export type SubmitResponse = {
  type: 'submit';
  date: string;
  setId: string;
  /** Pairs in correct relative order, 0..15. */
  pairs: number;
  perfect: boolean;
  /** Total score including the perfect bonus. Max 20. */
  total: number;
  maxScore: number;
  /** Per-position 🟩🟨🟥 marks for the player's order. */
  marks: string[];
  /** Ready-to-paste share text for the comments. */
  shareText: string;
  /** The correct order with values, revealed after submitting. */
  correctOrder: RevealItem[];
  /** The player's streak after this play. */
  streak: number;
  /** True when this score was recorded earlier today (not a new play). */
  alreadyPlayed: boolean;
};

export type LeaderboardEntry = {
  username: string;
  score: number;
};

/** GET /api/leaderboard — today's top scores in this subreddit. */
export type LeaderboardResponse = {
  type: 'leaderboard';
  date: string;
  entries: LeaderboardEntry[];
};

/** GET /api/me — the current player's stats. */
export type MeResponse = {
  type: 'me';
  username: string;
  streak: number;
  bestScore: number;
  totalPlays: number;
  playedToday: boolean;
};
