import { ServingCloud } from '../types/qoe';

export interface RuntimeEnvConfig {
  appEnv: string;
  servingCloud: ServingCloud;
  servingRegion: string;
  apiBaseUrl: string;
  mediaOriginUrl: string;
  liveOriginUrl: string;
  aiGatewayUrl: string;
}

export const INITIAL_RUNTIME_ENV: RuntimeEnvConfig = {
  appEnv: import.meta.env.VITE_APP_ENV || 'local',
  servingCloud:
    (import.meta.env.VITE_SERVING_CLOUD as ServingCloud) || 'aws-primary',
  servingRegion: import.meta.env.VITE_SERVING_REGION || 'ap-northeast-2',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000',
  mediaOriginUrl:
    import.meta.env.VITE_MEDIA_ORIGIN_URL || 'http://localhost:8080/hls',
  liveOriginUrl: import.meta.env.VITE_LIVE_ORIGIN_URL || 'http://localhost:8888',
  aiGatewayUrl: import.meta.env.VITE_AI_GATEWAY_URL || '',
};

export const CLOUD_PROFILES: Record<
  ServingCloud,
  { label: string; region: string; badgeColor: string; description: string }
> = {
  'aws-primary': {
    label: 'AWS Primary',
    region: 'ap-northeast-2 (Seoul)',
    badgeColor: '#F59E0B',
    description: 'Primary Web · API · K8s · S3 HLS Origin',
  },
  'gcp-standby': {
    label: 'GCP Standby (DR)',
    region: 'asia-northeast3 (Seoul)',
    badgeColor: '#3B82F6',
    description: 'Standby Web · API · K8s · GCS HLS Origin',
  },
  'local-dev': {
    label: 'Local MVP',
    region: 'localhost',
    badgeColor: '#10B981',
    description: 'Docker Compose · Nginx HLS Origin · MediaMTX',
  },
};
