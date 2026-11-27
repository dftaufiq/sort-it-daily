import './index.css';

import { context, requestExpandedMode } from '@devvit/web/client';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

/**
 * Inline (feed) view. Deliberately light: no game data, no heavy imports —
 * just the hook and a button into the expanded game view.
 */
export const Splash = () => {
  const today = new Date().toISOString().slice(0, 10);
  return (
    <div className="flex relative flex-col justify-center items-center min-h-screen gap-3 bg-white dark:bg-gray-900 px-4">
      <div className="text-5xl" aria-hidden>
        🧩
      </div>
      <h1 className="text-3xl font-extrabold text-center text-gray-900 dark:text-white">
        Sort It!
      </h1>
      <p className="text-base text-center text-gray-600 dark:text-gray-300 max-w-[320px]">
        One ordering puzzle a day. Six things, one correct order — how close
        can you get{context.username ? `, ${context.username}` : ''}?
      </p>
      <p className="text-sm text-gray-400 dark:text-gray-500">
        Today's puzzle · {today} · under 60 seconds
      </p>
      <button
        className="flex items-center justify-center bg-[#d93900] dark:bg-orange-600 text-white h-11 rounded-full cursor-pointer transition-colors px-6 mt-2 font-semibold hover:bg-[#c23300] dark:hover:bg-orange-700"
        onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}
      >
        ▶ Play today's Sort It!
      </button>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
