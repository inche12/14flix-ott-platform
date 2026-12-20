import { BrandConfig } from '../types/brand';

export const DEFAULT_BRAND_CONFIG: BrandConfig = {
  brandName: '14FLIX',
  shortName: '14F',
  logoUrl: '',
  faviconUrl: '/favicon.svg',
  primaryColor: '#E50914',
  backgroundColor: '#141414',
  heroBanner: {
    contentId: 'anime-cyberpunk',
    badge: 'NO BUFFERING · 일사천리 MULTI-CLOUD OTT',
    ctaLabel: '재생',
    secondaryLabel: '상세 정보',
  },
  copyrightText:
    '© 2026 14FLIX · KT Cloud TechUp 일사천리 Multi-Cloud OTT Lab. Educational Demo.',
  defaultLanguage: 'ko',
  navigationItems: [
    { label: '홈', path: '/' },
    { label: '시리즈', path: '/series' },
    { label: '영화', path: '/movies' },
    { label: 'LIVE', path: '/live' },
    { label: '내가 찜한 콘텐츠', path: '/my-list' },
  ],
  featureFlags: {
    enableLiveStreaming: true,
    enableQoeOverlay: true,
    enableLabMode: true,
    enableAiInterfaces: true,
  },
};
