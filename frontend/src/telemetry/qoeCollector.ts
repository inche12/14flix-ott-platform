import Hls from 'hls.js';
import { PlaybackState, QoeTelemetryRecord, ServingCloud } from '../types/qoe';

export function detectDeviceType(): 'desktop' | 'mobile' | 'tablet' {
  const ua = navigator.userAgent.toLowerCase();
  if (/ipad|tablet/.test(ua)) return 'tablet';
  if (/mobi|android|iphone/.test(ua) || window.innerWidth < 768) return 'mobile';
  return 'desktop';
}

export function detectBrowserType(): 'chrome' | 'safari' | 'firefox' | 'edge' | 'other' {
  const ua = navigator.userAgent;
  if (/Edg\//.test(ua)) return 'edge';
  if (/Firefox\//.test(ua)) return 'firefox';
  if (/Chrome\//.test(ua) && !/Edg\//.test(ua)) return 'chrome';
  if (/Safari\//.test(ua) && !/Chrome\//.test(ua)) return 'safari';
  return 'other';
}

export function computeBufferLengthSec(video: HTMLVideoElement): number {
  const { buffered, currentTime } = video;
  for (let i = 0; i < buffered.length; i += 1) {
    if (buffered.start(i) <= currentTime && buffered.end(i) >= currentTime) {
      return Math.max(0, Number((buffered.end(i) - currentTime).toFixed(2)));
    }
  }
  return 0;
}

export function getDroppedVideoFrames(video: HTMLVideoElement): number {
  if (typeof video.getVideoPlaybackQuality === 'function') {
    return video.getVideoPlaybackQuality().droppedVideoFrames || 0;
  }
  return 0;
}

export class QoeSessionCollector {
  readonly sessionId: string;
  private contentId: string;
  private startRequestTime: number;
  private startupTimeMs: number | null = null;
  private bufferingCount = 0;
  private bufferingDurationMs = 0;
  private bufferingStartedAt: number | null = null;
  private playbackErrorCount = 0;
  private qualitySwitchCount = 0;
  private currentBitrateKbps = 0;
  private estimatedThroughputKbps = 0;
  private lastSegmentDownloadTimeMs = 0;
  private playbackState: PlaybackState = 'loading';
  private lastLevelIndex = -1;

  constructor(contentId: string) {
    this.sessionId =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `sess-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    this.contentId = contentId;
    this.startRequestTime = performance.now();
  }

  onPlaying() {
    if (this.startupTimeMs === null) {
      this.startupTimeMs = Math.round(performance.now() - this.startRequestTime);
    }
    if (this.bufferingStartedAt !== null) {
      this.bufferingDurationMs += Math.round(performance.now() - this.bufferingStartedAt);
      this.bufferingStartedAt = null;
    }
    this.playbackState = 'playing';
  }

  onWaiting() {
    if (this.startupTimeMs !== null && this.bufferingStartedAt === null) {
      this.bufferingCount += 1;
      this.bufferingStartedAt = performance.now();
    }
    this.playbackState = 'buffering';
  }

  onPause() {
    this.playbackState = 'paused';
  }

  onEnded() {
    this.playbackState = 'ended';
  }

  onError() {
    this.playbackErrorCount += 1;
    this.playbackState = 'error';
  }

  onLevelSwitched(levelIndex: number, bitrateBps: number) {
    if (this.lastLevelIndex !== -1 && this.lastLevelIndex !== levelIndex) {
      this.qualitySwitchCount += 1;
    }
    this.lastLevelIndex = levelIndex;
    this.currentBitrateKbps = Math.round(bitrateBps / 1000);
  }

  onFragLoaded(hls: Hls | null, stats: { loading?: { start: number; end: number }; total?: number }) {
    if (stats.loading && stats.loading.end >= stats.loading.start) {
      this.lastSegmentDownloadTimeMs = Math.round(stats.loading.end - stats.loading.start);
    }
    if (hls && typeof hls.bandwidthEstimate === 'number' && Number.isFinite(hls.bandwidthEstimate)) {
      this.estimatedThroughputKbps = Math.round(hls.bandwidthEstimate / 1000);
    } else if (this.lastSegmentDownloadTimeMs > 0 && stats.total) {
      const kbps = (stats.total * 8) / this.lastSegmentDownloadTimeMs;
      this.estimatedThroughputKbps = Math.round(kbps);
    }
  }

  snapshot(
    video: HTMLVideoElement,
    experimentId: string,
    servingCloud: ServingCloud,
    servingRegion: string
  ): QoeTelemetryRecord {
    const ongoingBufferMs =
      this.bufferingStartedAt !== null
        ? Math.round(performance.now() - this.bufferingStartedAt)
        : 0;

    return {
      session_id: this.sessionId,
      experiment_id: experimentId,
      content_id: this.contentId,
      device_type: detectDeviceType(),
      browser_type: detectBrowserType(),
      timestamp: new Date().toISOString(),
      startup_time_ms: this.startupTimeMs,
      buffering_count: this.bufferingCount,
      buffering_duration_ms: this.bufferingDurationMs + ongoingBufferMs,
      buffer_length_sec: computeBufferLengthSec(video),
      current_bitrate_kbps: this.currentBitrateKbps,
      estimated_throughput_kbps: this.estimatedThroughputKbps,
      segment_download_time_ms: this.lastSegmentDownloadTimeMs,
      playback_error_count: this.playbackErrorCount,
      dropped_frames: getDroppedVideoFrames(video),
      quality_switch_count: this.qualitySwitchCount,
      playback_position_sec: Number((video.currentTime || 0).toFixed(2)),
      playback_state: this.playbackState,
      serving_region: servingRegion,
      serving_cloud: servingCloud,
    };
  }
}
