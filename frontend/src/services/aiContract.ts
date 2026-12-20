/**
 * Decoupled AI Integration Contracts (AI-01, AI-02, AI-03)
 *
 * Rule: Even when AI services are disconnected or models are untrained,
 * playback and core OTT features MUST continue normally.
 * Never fabricate fake model accuracy or fake buffering probabilities.
 */

export type AiServiceStatus = 'not_connected' | 'untrained' | 'ready' | 'error';

export interface Ai01TrafficForecast {
  status: AiServiceStatus;
  models: ('XGBoost' | 'LightGBM' | 'Holt-Winters')[];
  horizonMin: number | null;
  predictedRps: number | null;
  predictedViewers: number | null;
  message: string;
}

export interface Ai02QoeRiskPrediction {
  status: AiServiceStatus;
  models: ('Logistic Regression' | 'XGBoost' | 'LightGBM')[];
  rebufferProb10s: number | null;
  message: string;
}

export interface Ai03IncidentAnalysis {
  status: AiServiceStatus;
  engines: ('AWS Bedrock' | 'K8sGPT')[];
  summary: string | null;
  recommendedActions: string[];
  message: string;
}

export async function fetchAiModuleSnapshots(
  aiGatewayUrl: string
): Promise<{
  ai01: Ai01TrafficForecast;
  ai02: Ai02QoeRiskPrediction;
  ai03: Ai03IncidentAnalysis;
}> {
  if (!aiGatewayUrl) {
    return {
      ai01: {
        status: 'not_connected',
        models: ['XGBoost', 'LightGBM', 'Holt-Winters'],
        horizonMin: null,
        predictedRps: null,
        predictedViewers: null,
        message: 'AI-01 엔드포인트 미연동 (Phase 6 연동 예정 — 임의 예측값 미표시)',
      },
      ai02: {
        status: 'not_connected',
        models: ['Logistic Regression', 'XGBoost', 'LightGBM'],
        rebufferProb10s: null,
        message: 'AI-02 모델 미연동 (학습 전 모델의 버퍼링 확률을 임의로 생성하지 않음)',
      },
      ai03: {
        status: 'not_connected',
        engines: ['AWS Bedrock', 'K8sGPT'],
        summary: null,
        recommendedActions: [],
        message: 'AI-03 관제 클러스터(KT Cloud) 미연동 상태',
      },
    };
  }

  try {
    const res = await fetch(`${aiGatewayUrl}/api/ai/status`, {
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch {
    return {
      ai01: {
        status: 'error',
        models: ['XGBoost', 'LightGBM', 'Holt-Winters'],
        horizonMin: null,
        predictedRps: null,
        predictedViewers: null,
        message: 'AI-01 게이트웨이 응답 없음 — 영상 재생은 정상 동작합니다.',
      },
      ai02: {
        status: 'error',
        models: ['Logistic Regression', 'XGBoost', 'LightGBM'],
        rebufferProb10s: null,
        message: 'AI-02 게이트웨이 응답 없음 — 실측 QoE 지표만 표시합니다.',
      },
      ai03: {
        status: 'error',
        engines: ['AWS Bedrock', 'K8sGPT'],
        summary: null,
        recommendedActions: [],
        message: 'AI-03 게이트웨이 응답 없음',
      },
    };
  }
}
