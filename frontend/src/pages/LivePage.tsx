import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Radio, Play, Info } from 'lucide-react';
import { CATALOG_ITEMS } from '../services/catalogData';

export const LivePage: React.FC = () => {
  const navigate = useNavigate();
  const liveChannels = CATALOG_ITEMS.filter((i) => i.type === 'live');

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 pt-24 pb-12 space-y-6">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 text-red-500 text-xs font-bold tracking-wider uppercase">
          <Radio className="w-4 h-4 animate-pulse" />
          OBS → MediaMTX → FFmpeg → HLS → Web Player
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-white">실시간 LIVE 방송</h1>
        <p className="text-sm text-zinc-400 max-w-2xl">
          온프레미스 송출센터와 멀티클라우드 Origin을 통해 송출되는 라이브 채널입니다.
          송출 종료 채널을 클릭하면 종료 안내 및 재연결 UI를 확인할 수 있습니다.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {liveChannels.map((ch) => {
          const isOnAir = ch.liveStatus === 'LIVE';
          return (
            <div
              key={ch.id}
              className="rounded-xl overflow-hidden bg-[#1a1a1a] border border-white/10 flex flex-col justify-between"
            >
              <div
                className="aspect-video p-5 flex flex-col justify-between"
                style={{
                  background: `linear-gradient(135deg, ${ch.posterGradient[0]}, ${ch.posterGradient[1]} 60%, ${ch.posterGradient[2]})`,
                }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-bold ${
                      isOnAir ? 'bg-red-600 text-white' : 'bg-zinc-700 text-zinc-200'
                    }`}
                  >
                    <Radio className={`w-3.5 h-3.5 ${isOnAir ? 'animate-pulse' : ''}`} />
                    {ch.liveStatus}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-black/60 text-[11px] text-zinc-200">
                    {ch.tag}
                  </span>
                </div>

                <div>
                  <h2 className="text-lg font-bold text-white">{ch.title}</h2>
                  <p className="text-xs text-zinc-300">{ch.subtitle}</p>
                </div>
              </div>

              <div className="p-5 space-y-4">
                <p className="text-xs text-zinc-300 leading-relaxed">{ch.description}</p>
                {ch.liveChannelNote && (
                  <div className="flex items-start gap-2 text-[11px] text-zinc-400 bg-black/40 p-2.5 rounded border border-white/5">
                    <Info className="w-3.5 h-3.5 mt-0.5 shrink-0 text-sky-400" />
                    <span>{ch.liveChannelNote}</span>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => navigate(`/watch/${ch.id}`)}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded font-bold text-sm text-white transition hover:opacity-90"
                  style={{
                    backgroundColor: isOnAir ? 'var(--brand-primary)' : '#3f3f46',
                  }}
                >
                  <Play className="w-4 h-4 fill-white" />
                  {isOnAir ? '실시간 시청하기' : '종료 안내 / 재연결 화면 보기'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
