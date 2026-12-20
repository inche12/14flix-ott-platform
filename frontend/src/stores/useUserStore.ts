import { create } from 'zustand';
import { WatchProgress } from '../types/content';

const MY_LIST_KEY = '14flix_my_list_v1';
const PROGRESS_KEY = '14flix_watch_progress_v1';

interface UserLibraryState {
  myList: string[];
  progressMap: Record<string, WatchProgress>;
  toggleMyList: (contentId: string) => void;
  isInMyList: (contentId: string) => boolean;
  saveProgress: (contentId: string, positionSec: number, durationSec: number) => void;
  getProgress: (contentId: string) => WatchProgress | undefined;
}

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const useUserStore = create<UserLibraryState>((set, get) => ({
  myList: loadJson<string[]>(MY_LIST_KEY, ['anime-cyberpunk', 'series-squid-game', 'anime-demon-slayer']),
  progressMap: loadJson<Record<string, WatchProgress>>(PROGRESS_KEY, {
    'series-squid-game': {
      contentId: 'series-squid-game',
      positionSec: 1620,
      durationSec: 3600,
      updatedAt: new Date().toISOString(),
    },
    'anime-demon-slayer': {
      contentId: 'anime-demon-slayer',
      positionSec: 3150,
      durationSec: 7020,
      updatedAt: new Date().toISOString(),
    },
    'movie-interstellar': {
      contentId: 'movie-interstellar',
      positionSec: 2400,
      durationSec: 10140,
      updatedAt: new Date().toISOString(),
    },
  }),

  toggleMyList: (contentId) => {
    const current = get().myList;
    const next = current.includes(contentId)
      ? current.filter((id) => id !== contentId)
      : [contentId, ...current];
    localStorage.setItem(MY_LIST_KEY, JSON.stringify(next));
    set({ myList: next });
  },

  isInMyList: (contentId) => get().myList.includes(contentId),

  saveProgress: (contentId, positionSec, durationSec) => {
    if (!Number.isFinite(positionSec) || !Number.isFinite(durationSec) || durationSec <= 0) {
      return;
    }
    const nextMap: Record<string, WatchProgress> = {
      ...get().progressMap,
      [contentId]: {
        contentId,
        positionSec: Math.min(positionSec, durationSec),
        durationSec,
        updatedAt: new Date().toISOString(),
      },
    };
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(nextMap));
    set({ progressMap: nextMap });
  },

  getProgress: (contentId) => get().progressMap[contentId],
}));
