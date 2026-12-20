export type ContentType = 'movie' | 'series' | 'live';

export interface ContentItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  type: ContentType;
  genres: string[];
  year: number;
  durationSec: number;
  durationLabel: string;
  rating: string;
  maxQuality: '1080p' | '720p' | '480p';
  hlsUrl: string;
  backupHlsUrl?: string;
  subtitleVttUrl?: string;
  backdropUrl?: string;
  posterUrl?: string;
  posterGradient: [string, string, string];
  accentColor: string;
  tag?: string;
  isTop10?: boolean;
  top10Rank?: number;
  isLive?: boolean;
  liveStatus?: 'LIVE' | 'STANDBY' | 'ENDED';
  liveChannelNote?: string;
  licenseNote: string;
}

export interface WatchProgress {
  contentId: string;
  positionSec: number;
  durationSec: number;
  updatedAt: string;
}
