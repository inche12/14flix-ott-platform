import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Cloud, Download, FlaskConical, Link2 } from 'lucide-react';
import { useCatalogStore } from '../stores/useCatalogStore';
import { HlsPlayer } from '../player/HlsPlayer';
import { useQoeStore } from '../stores/useQoeStore';
import { ServingCloud } from '../types/qoe';

export const WatchPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { items, getById } = useCatalogStore();
  const content = (id ? getById(id) : undefined) || items[0];

  const { servingCloud, switchServingCloud, markFailoverRecovered, exportJson, exportCsv } =
    useQoeStore();

  const [customUrlInput, setCustomUrlInput] = useState('');
  const [activeOverrideUrl, setActiveOverrideUrl] = useState('');

  const handleQuickFailover = (target: ServingCloud) => {
    const start = performance.now();
    const evId = switchServingCloud(target, `플레이어 화면에서 ${target} 전환 테스트`);
    window.setTimeout(() => {
      markFailoverRecovered(evId, performance.now() - start);
    }, 350);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-20 pb-12 space-y-5">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm text-zinc-300 hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" />
          뒤로 가기
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              handleQuickFailover(servingCloud === 'aws-primary' ? 'gcp-standby' : 'aws-primary')
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 text-xs font-semibold text-amber-300 transition"
          >
            <Cloud className="w-3.5 h-3.5" />
            {servingCloud === 'aws-primary' ? 'GCP Standby 전환 테스트' : 'AWS Primary 복귀 테스트'}
          </button>

          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 text-xs text-zinc-200 transition"
          >
            <Download className="w-3.5 h-3.5" />
            QoE CSV
          </button>

          <button
            type="button"
            onClick={exportJson}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 text-xs text-zinc-200 transition"
          >
            <Download className="w-3.5 h-3.5" />
            QoE JSON
          </button>

          <Link
            to="/lab"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-emerald-600/25 hover:bg-emerald-600/35 text-xs font-semibold text-emerald-300 transition"
          >
            <FlaskConical className="w-3.5 h-3.5" />
            Lab 대시보드
          </Link>
        </div>
      </div>

      {/* HLS Player */}
      <HlsPlayer content={content} overrideStreamUrl={activeOverrideUrl} />

      {/* Custom HLS (.m3u8) Stream Tester */}
      <div className="rounded-lg bg-[#1b1b1b] border border-white/10 p-4 space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-semibold text-zinc-300">
          <Link2 className="w-4 h-4 text-sky-400" />
          <span>테스트용 HLS(.m3u8) 직접 지정 (로컬 Nginx / MediaMTX / 공개 ABR 스트림)</span>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="url"
            value={customUrlInput}
            onChange={(e) => setCustomUrlInput(e.target.value)}
            placeholder={content.hlsUrl}
            className="flex-1 px-3 py-2 rounded bg-black/50 border border-white/15 text-xs font-mono text-zinc-200 focus:outline-none focus:border-white/40"
          />
          <button
            type="button"
            onClick={() => setActiveOverrideUrl(customUrlInput.trim())}
            className="px-4 py-2 rounded text-xs font-bold text-white transition hover:opacity-90"
            style={{ backgroundColor: 'var(--brand-primary)' }}
          >
            스트림 적용
          </button>
          {activeOverrideUrl && (
            <button
              type="button"
              onClick={() => {
                setCustomUrlInput('');
                setActiveOverrideUrl('');
              }}
              className="px-3 py-2 rounded bg-white/10 hover:bg-white/20 text-xs text-zinc-300"
            >
              기본값 복원
            </button>
          )}
        </div>
      </div>

      {/* Metadata */}
      <div className="space-y-2 pt-1">
        <h1 className="text-xl sm:text-2xl font-black text-white">{content.title}</h1>
        <p className="text-xs sm:text-sm text-zinc-400">
          {content.subtitle} · {content.genres.join(', ')} · {content.licenseNote}
        </p>
        <p className="text-sm text-zinc-200 leading-relaxed max-w-3xl">{content.description}</p>
      </div>
    </div>
  );
};
