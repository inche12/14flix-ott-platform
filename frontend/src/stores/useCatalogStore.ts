import { create } from 'zustand';
import { ContentItem } from '../types/content';
import { CATALOG_ITEMS } from '../services/catalogData';
import { fetchTmdbCatalog } from '../services/tmdbService';

const TMDB_KEY_STORAGE = '14flix_tmdb_key_v1';

export type TmdbStatus = 'idle' | 'loading' | 'connected' | 'error';

interface CatalogStoreState {
  items: ContentItem[];
  tmdbKey: string;
  tmdbStatus: TmdbStatus;
  tmdbError: string | null;
  tmdbLoadedCount: number;
  initCatalog: () => Promise<void>;
  connectTmdb: (apiKeyOrToken: string) => Promise<boolean>;
  disconnectTmdb: () => void;
  getById: (id: string) => ContentItem | undefined;
}

function getInitialKey(): string {
  const envKey = (import.meta.env.VITE_TMDB_API_KEY as string | undefined) || '';
  try {
    return localStorage.getItem(TMDB_KEY_STORAGE) || envKey;
  } catch {
    return envKey;
  }
}

const LIVE_ITEMS = CATALOG_ITEMS.filter((i) => i.type === 'live');

export const useCatalogStore = create<CatalogStoreState>((set, get) => ({
  items: CATALOG_ITEMS,
  tmdbKey: getInitialKey(),
  tmdbStatus: 'idle',
  tmdbError: null,
  tmdbLoadedCount: 0,

  initCatalog: async () => {
    const savedKey = get().tmdbKey.trim();
    if (!savedKey) return;
    await get().connectTmdb(savedKey);
  },

  connectTmdb: async (apiKeyOrToken) => {
    const trimmed = apiKeyOrToken.trim();
    if (!trimmed) {
      set({ tmdbStatus: 'error', tmdbError: 'TMDB API 키 또는 토큰을 입력해 주세요.' });
      return false;
    }

    set({ tmdbStatus: 'loading', tmdbError: null });
    try {
      const tmdbItems = await fetchTmdbCatalog(trimmed);
      if (tmdbItems.length === 0) {
        throw new Error('TMDB에서 불러온 콘텐츠가 없습니다.');
      }
      localStorage.setItem(TMDB_KEY_STORAGE, trimmed);
      set({
        items: [...tmdbItems, ...LIVE_ITEMS],
        tmdbKey: trimmed,
        tmdbStatus: 'connected',
        tmdbError: null,
        tmdbLoadedCount: tmdbItems.length,
      });
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'TMDB 연동 중 오류가 발생했습니다.';
      set({
        items: CATALOG_ITEMS,
        tmdbStatus: 'error',
        tmdbError: msg,
        tmdbLoadedCount: 0,
      });
      return false;
    }
  },

  disconnectTmdb: () => {
    localStorage.removeItem(TMDB_KEY_STORAGE);
    set({
      items: CATALOG_ITEMS,
      tmdbKey: '',
      tmdbStatus: 'idle',
      tmdbError: null,
      tmdbLoadedCount: 0,
    });
  },

  getById: (id) => get().items.find((i) => i.id === id),
}));
