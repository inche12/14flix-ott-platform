import { create } from 'zustand';
import { BrandConfig } from '../types/brand';
import { DEFAULT_BRAND_CONFIG } from '../config/defaultBrand';

const STORAGE_KEY = '14flix_brand_override_v1';

interface BrandState {
  brand: BrandConfig;
  loaded: boolean;
  loadBrand: () => Promise<void>;
  updateBrand: (partial: Partial<BrandConfig>) => void;
  resetBrand: () => void;
}

function applyBrandToDom(brand: BrandConfig) {
  const root = document.documentElement;
  root.style.setProperty('--brand-primary', brand.primaryColor);
  root.style.setProperty('--brand-bg', brand.backgroundColor);
  document.title = brand.brandName;

  if (brand.faviconUrl) {
    const link =
      document.querySelector<HTMLLinkElement>("link[rel~='icon']") ||
      document.createElement('link');
    link.rel = 'icon';
    link.href = brand.faviconUrl;
    document.head.appendChild(link);
  }
}

export const useBrandStore = create<BrandState>((set, get) => ({
  brand: DEFAULT_BRAND_CONFIG,
  loaded: false,

  loadBrand: async () => {
    let baseBrand = DEFAULT_BRAND_CONFIG;
    try {
      const res = await fetch('/brand.json', { cache: 'no-store' });
      if (res.ok) {
        const json = (await res.json()) as Partial<BrandConfig>;
        baseBrand = { ...DEFAULT_BRAND_CONFIG, ...json };
      }
    } catch {
      // Fall back to default brand config
    }

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const override = JSON.parse(saved) as Partial<BrandConfig>;
        baseBrand = { ...baseBrand, ...override };
      }
    } catch {
      // Ignore malformed localStorage
    }

    applyBrandToDom(baseBrand);
    set({ brand: baseBrand, loaded: true });
  },

  updateBrand: (partial) => {
    const next = { ...get().brand, ...partial };
    applyBrandToDom(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
    set({ brand: next });
  },

  resetBrand: () => {
    localStorage.removeItem(STORAGE_KEY);
    applyBrandToDom(DEFAULT_BRAND_CONFIG);
    set({ brand: DEFAULT_BRAND_CONFIG });
  },
}));
