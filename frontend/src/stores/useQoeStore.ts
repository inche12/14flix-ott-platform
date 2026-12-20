import { create } from 'zustand';
import { FailoverEventRecord, QoeTelemetryRecord, ServingCloud } from '../types/qoe';
import { CLOUD_PROFILES, INITIAL_RUNTIME_ENV } from '../config/runtimeEnv';

const MAX_RECORDS = 300;

interface QoeStoreState {
  records: QoeTelemetryRecord[];
  latest: QoeTelemetryRecord | null;
  experimentId: string;
  servingCloud: ServingCloud;
  servingRegion: string;
  failoverHistory: FailoverEventRecord[];
  pushRecord: (record: QoeTelemetryRecord) => void;
  setExperimentId: (id: string) => void;
  switchServingCloud: (target: ServingCloud, note?: string) => string;
  markFailoverRecovered: (eventId: string, recoveryTimeMs: number) => void;
  clearRecords: () => void;
  exportJson: () => void;
  exportCsv: () => void;
}

export const useQoeStore = create<QoeStoreState>((set, get) => ({
  records: [],
  latest: null,
  experimentId: 'EXP-2026-001',
  servingCloud: INITIAL_RUNTIME_ENV.servingCloud,
  servingRegion: INITIAL_RUNTIME_ENV.servingRegion,
  failoverHistory: [],

  pushRecord: (record) => {
    set((state) => {
      const next = [...state.records, record];
      if (next.length > MAX_RECORDS) {
        next.splice(0, next.length - MAX_RECORDS);
      }
      return { records: next, latest: record };
    });
  },

  setExperimentId: (id) => set({ experimentId: id.trim() || 'EXP-DEFAULT' }),

  switchServingCloud: (target, note) => {
    const prev = get().servingCloud;
    const eventId = `fo-${Date.now()}`;
    const nextRegion = CLOUD_PROFILES[target].region;
    const ev: FailoverEventRecord = {
      id: eventId,
      timestamp: new Date().toISOString(),
      experiment_id: get().experimentId,
      fromCloud: prev,
      toCloud: target,
      recovery_time_ms: null,
      status: prev === target ? 'recovered' : 'switching',
      note: note || `${prev} → ${target} 서비스 경로 전환`,
    };
    set((state) => ({
      servingCloud: target,
      servingRegion: nextRegion,
      failoverHistory: [ev, ...state.failoverHistory].slice(0, 30),
    }));
    return eventId;
  },

  markFailoverRecovered: (eventId, recoveryTimeMs) => {
    set((state) => ({
      failoverHistory: state.failoverHistory.map((item) =>
        item.id === eventId
          ? { ...item, status: 'recovered', recovery_time_ms: Math.round(recoveryTimeMs) }
          : item
      ),
    }));
  },

  clearRecords: () => set({ records: [], latest: null }),

  exportJson: () => {
    const payload = {
      exported_at: new Date().toISOString(),
      experiment_id: get().experimentId,
      serving_cloud: get().servingCloud,
      records: get().records,
      failover_history: get().failoverHistory,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    downloadBlob(blob, `qoe_${get().experimentId}_${Date.now()}.json`);
  },

  exportCsv: () => {
    const rows = get().records;
    if (rows.length === 0) return;
    const headers = Object.keys(rows[0]) as (keyof QoeTelemetryRecord)[];
    const csvLines = [
      headers.join(','),
      ...rows.map((row) =>
        headers
          .map((h) => {
            const val = row[h];
            return val === null || val === undefined ? '' : String(val);
          })
          .join(',')
      ),
    ];
    const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    downloadBlob(blob, `qoe_${get().experimentId}_${Date.now()}.csv`);
  },
}));

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
