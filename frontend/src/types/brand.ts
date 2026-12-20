export interface BrandNavItem {
  label: string;
  path: string;
}

export interface BrandHeroConfig {
  contentId: string;
  badge: string;
  ctaLabel: string;
  secondaryLabel: string;
}

export interface BrandFeatureFlags {
  enableLiveStreaming: boolean;
  enableQoeOverlay: boolean;
  enableLabMode: boolean;
  enableAiInterfaces: boolean;
}

export interface BrandConfig {
  brandName: string;
  shortName: string;
  logoUrl: string;
  faviconUrl: string;
  primaryColor: string;
  backgroundColor: string;
  heroBanner: BrandHeroConfig;
  copyrightText: string;
  defaultLanguage: string;
  navigationItems: BrandNavItem[];
  featureFlags: BrandFeatureFlags;
}
