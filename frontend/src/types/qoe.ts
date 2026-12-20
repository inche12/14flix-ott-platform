export type ServingCloud = 'aws-primary' | 'gcp-standby' | 'local-dev';

export type PlaybackState =
  | 'idle'
  | 'loading'
  | 'playing'
  | 'buffering'
  | 'paused'
  | 'ended'
  | 'error';

export interface QoeTelemetryRecord {
  session_id: string;
  experiment_id: string;
  content_id: string;
  device_type: 'desktop' | 'mobile' | 'tablet';
  browser_type: 'chrome' | 'safari' | 'firefox' | 'edge' | 'other';
  timestamp: string;
  startup_time_ms: number | null;
  buffering_count: number;
  buffering_duration_ms: number;
  buffer_length_sec: number;
  current_bitrate_kbps: number;
  estimated_throughput_kbps: number;
  segment_download_time_ms: number;
  playback_error_count: number;
  dropped_frames: number;
  quality_switch_count: number;
  playback_position_sec: number;
  playback_state: PlaybackState;
  serving_region: string;
  serving_cloud: ServingCloud;
}

export interface FailoverEventRecord {
  id: string;
  timestamp: string;
  experiment_id: string;
  fromCloud: ServingCloud;
  toCloud: ServingCloud;
  recovery_time_ms: number | null;
  status: 'switching' | 'recovered' | 'failed';
  note: string;
}
