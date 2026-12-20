import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Cloud,
  Download,
  Lock,
  RefreshCw,
  Trash2,
  Cpu,
  AlertCircle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { useAuthStore } from '../stores/useAuthStore';
import { useQoeStore } from '../stores/useQoeStore';
import { CLOUD_PROFILES, INITIAL_RUNTIME_ENV } from '../config/runtimeEnv';
import { ServingCloud } from '../types/qoe';
import {
  Ai01TrafficForecast,
  Ai02QoeRiskPrediction,
  Ai03IncidentAnalysis,
  fetchAiModuleSnapshots,
} from '../services/aiContract';

export const LabPage: React.FC = () => {
  const { user, loginAsDemo } = useAuthStore();
  const {
    records,
    latest,
    experimentId,
    servingCloud,
    servingRegion,
    failoverHistory,
    setExperimentId,
    switchServingCloud,
    markFailoverRecovered,
    clearRecords,
    exportJson,
    exportCsv,
  } = useQoeStore();

  const [aiState, setAiState] = useState<{
    ai01: Ai01TrafficForecast;
    ai02: Ai02QoeRiskPrediction;
    ai03: Ai03IncidentAnalysis;
  } | null>(null);

  useEffect(() => {
    fetchAiModuleSnapshots(INITIAL_RUNTIME_ENV.aiGatewayUrl).then(setAiState);
  }, []);

  // Admin Access Control Gate
  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 pt-20">
        <div className="max-w-md w-full rounded-xl bg-[#1a1a1a] border border-white/15 p-7 text-center space-y-4">
          <Lock className="w-10 h-10 text-amber-400 mx-auto" />
          <h1 className="text-xl font-bold text-white">관리자 전용 실험 화면 (/lab)</h1>
          <p className="text-xs text-zinc-400 leading-relaxed">
            네트워크 품질 실험, 멀티클라우드 Failover 제어 및 QoE 데이터 내보내기는 인증된 관리자만 접근할 수 있습니다.
          </p>
          <div className="flex flex-col sm:flex-row gap-2 justify-center pt-2">
            <button
              type="button"
              onClick={() => loginAsDemo('admin')}
              className="px-4 py-2 rounded font-bold text-xs text-white"
              style={{ backgroundColor: 'var(--brand-primary)' }}
            >
              관리자 데모 계정으로 로그인
            </button>
            <Link
              to="/login"
              className="px-4 py-2 rounded bg-white/10 hover:bg-white/20 text-xs font-semibold text-zinc-200"
            >
              로그인 페이지 이동
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const chartData = records.slice(-40).map((r, idx) => ({
    idx: idx + 1,
    time: r.timestamp.slice(11, 19),
    bitrate: r.current_bitrate_kbps,
    throughput: r.estimated_throughput_kbps,
    buffer: r.buffer_length_sec,
  }));

  const triggerCloudSwitch = (target: ServingCloud) => {
    const t0 = performance.now();
    const evId = switchServingCloud(target, `Lab 수동 전환 (${servingCloud} → ${target})`);
    window.setTimeout(() => {
      markFailoverRecovered(evId, performance.now() - t0);
    }, 300);
  };

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 pt-24 pb-12 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider">
            <Activity className="w-4 h-4" />
            Admin Network & Multi-Cloud QoE Lab
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white mt-1">
            네트워크 품질 · DR 장애 전환 실험실
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            가상 접속망 실험은 실제 5G 기지국 핸드오버가 아닌 온프레미스 Linux Router(tc/netem, Mininet) IP 네트워크 수준의 모의 실험입니다.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={experimentId}
            onChange={(e) => setExperimentId(e.target.value)}
            className="px-3 py-1.5 rounded bg-zinc-900 border border-white/15 text-xs font-mono text-white w-40"
            title="온프레미스 네트워크 로그 연계용 실험 ID"
          />
          <button
            type="button"
            onClick={exportCsv}
            disabled={records.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 disabled:opacity-40 text-xs font-semibold text-white"
          >
            <Download className="w-3.5 h-3.5" />
            CSV ({records.length})
          </button>
          <button
            type="button"
            onClick={exportJson}
            disabled={records.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 disabled:opacity-40 text-xs font-semibold text-white"
          >
            <Download className="w-3.5 h-3.5" />
            JSON
          </button>
          <button
            type="button"
            onClick={clearRecords}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-red-950/60 hover:bg-red-900/70 text-xs text-red-300"
          >
            <Trash2 className="w-3.5 h-3.5" />
            초기화
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="rounded-xl bg-[#1a1a1a] border border-white/10 p-4">
          <div className="text-xs text-zinc-400">접속 서비스 환경</div>
          <div className="text-lg font-bold text-white mt-1">
            {CLOUD_PROFILES[servingCloud].label}
          </div>
          <div className="text-[11px] text-zinc-400 font-mono">{servingRegion}</div>
        </div>
        <div className="rounded-xl bg-[#1a1a1a] border border-white/10 p-4">
          <div className="text-xs text-zinc-400">현재 비트레이트</div>
          <div className="text-lg font-bold text-emerald-400 mt-1">
            {latest?.current_bitrate_kbps ?? 0} kbps
          </div>
          <div className="text-[11px] text-zinc-400">
            화질 전환 {latest?.quality_switch_count ?? 0}회
          </div>
        </div>
        <div className="rounded-xl bg-[#1a1a1a] border border-white/10 p-4">
          <div className="text-xs text-zinc-400">추정 처리량</div>
          <div className="text-lg font-bold text-sky-400 mt-1">
            {latest?.estimated_throughput_kbps ?? 0} kbps
          </div>
          <div className="text-[11px] text-zinc-400">
            세그먼트 {latest?.segment_download_time_ms ?? 0}ms
          </div>
        </div>
        <div className="rounded-xl bg-[#1a1a1a] border border-white/10 p-4">
          <div className="text-xs text-zinc-400">버퍼 잔량</div>
          <div className="text-lg font-bold text-amber-400 mt-1">
            {latest?.buffer_length_sec ?? 0} sec
          </div>
          <div className="text-[11px] text-zinc-400">
            중단 {latest?.buffering_count ?? 0}회 ({latest?.buffering_duration_ms ?? 0}ms)
          </div>
        </div>
        <div className="rounded-xl bg-[#1a1a1a] border border-white/10 p-4">
          <div className="text-xs text-zinc-400">초기 기동 / 프레임 드랍</div>
          <div className="text-lg font-bold text-white mt-1">
            {latest?.startup_time_ms ?? '-'} ms
          </div>
          <div className="text-[11px] text-zinc-400">
            드랍 {latest?.dropped_frames ?? 0} · 오류 {latest?.playback_error_count ?? 0}
          </div>
        </div>
      </div>

      {/* Real-time QoE Chart + Cloud Failover Control */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-xl bg-[#1a1a1a] border border-white/10 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white">실시간 비트레이트 · 추정 처리량 (kbps)</h2>
            <span className="text-[11px] text-zinc-400 font-mono">
              실험 ID: {experimentId}
            </span>
          </div>

          {chartData.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-center text-xs text-zinc-400 bg-black/30 rounded-lg border border-white/5 p-4">
              <AlertCircle className="w-6 h-6 text-zinc-500 mb-2" />
              <p>수집된 실측 QoE 데이터가 아직 없습니다.</p>
              <Link to="/watch/vod-bbb" className="mt-3 text-emerald-400 underline">
                영상 재생 화면으로 이동해 QoE 수집 시작하기 →
              </Link>
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                  <XAxis dataKey="time" stroke="#71717a" fontSize={11} />
                  <YAxis stroke="#71717a" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#18181b',
                      border: '1px solid #3f3f46',
                      fontSize: 12,
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Line
                    type="monotone"
                    dataKey="bitrate"
                    name="현재 비트레이트(kbps)"
                    stroke="#10B981"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="throughput"
                    name="추정 처리량(kbps)"
                    stroke="#38BDF8"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Multi-Cloud DR Control Panel */}
        <div className="rounded-xl bg-[#1a1a1a] border border-white/10 p-5 space-y-4">
          <div className="flex items-center gap-2 font-bold text-sm text-white">
            <Cloud className="w-4 h-4 text-amber-400" />
            <span>AWS ↔ GCP 장애 전환(Failover) 제어</span>
          </div>

          <div className="space-y-2">
            {(['aws-primary', 'gcp-standby', 'local-dev'] as ServingCloud[]).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => triggerCloudSwitch(c)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border text-xs font-semibold transition ${
                  servingCloud === c
                    ? 'bg-white/15 border-white text-white'
                    : 'bg-black/30 border-white/10 text-zinc-300 hover:border-white/30'
                }`}
              >
                <span>{CLOUD_PROFILES[c].label}</span>
                <RefreshCw className="w-3.5 h-3.5 opacity-70" />
              </button>
            ))}
          </div>

          <div className="border-t border-white/10 pt-3 space-y-2">
            <div className="text-xs font-semibold text-zinc-400">최근 전환 및 복구 시간 기록</div>
            {failoverHistory.length === 0 ? (
              <p className="text-[11px] text-zinc-500">아직 전환 이력이 없습니다.</p>
            ) : (
              <div className="space-y-1.5 max-h-36 overflow-y-auto text-[11px] font-mono">
                {failoverHistory.map((ev) => (
                  <div
                    key={ev.id}
                    className="p-2 rounded bg-black/40 border border-white/5 flex justify-between gap-2"
                  >
                    <span className="truncate text-zinc-300">
                      {ev.fromCloud} → {ev.toCloud}
                    </span>
                    <span className="text-emerald-400 shrink-0">
                      {ev.recovery_time_ms !== null ? `${ev.recovery_time_ms}ms` : '전환중'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Decoupled AI Integration Interface Status (AI-01, AI-02, AI-03) */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-white">
          <Cpu className="w-4 h-4 text-purple-400" />
          <span>AI 연동 인터페이스 상태 (KT Cloud 통합관제 연계)</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl bg-[#1a1a1a] border border-white/10 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white">AI-01 · 트래픽 수요 예측</span>
              <span className="px-2 py-0.5 rounded bg-zinc-800 text-[10px] font-mono text-zinc-400">
                {aiState?.ai01.status || 'not_connected'}
              </span>
            </div>
            <p className="text-[11px] text-zinc-400">XGBoost · LightGBM · Holt-Winters</p>
            <p className="text-xs text-zinc-300">{aiState?.ai01.message}</p>
          </div>

          <div className="rounded-xl bg-[#1a1a1a] border border-white/10 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white">AI-02 · 10초 내 버퍼링 예측</span>
              <span className="px-2 py-0.5 rounded bg-zinc-800 text-[10px] font-mono text-zinc-400">
                {aiState?.ai02.status || 'not_connected'}
              </span>
            </div>
            <p className="text-[11px] text-zinc-400">Logistic Regression · XGBoost · LightGBM</p>
            <p className="text-xs text-zinc-300">{aiState?.ai02.message}</p>
          </div>

          <div className="rounded-xl bg-[#1a1a1a] border border-white/10 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white">AI-03 · 장애 원인 분석</span>
              <span className="px-2 py-0.5 rounded bg-zinc-800 text-[10px] font-mono text-zinc-400">
                {aiState?.ai03.status || 'not_connected'}
              </span>
            </div>
            <p className="text-[11px] text-zinc-400">AWS Bedrock · K8sGPT · Slack</p>
            <p className="text-xs text-zinc-300">{aiState?.ai03.message}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
