import React from 'react';
import { X, Play, Plus, Check, Radio, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ContentItem } from '../types/content';
import { useUserStore } from '../stores/useUserStore';

interface ContentModalProps {
  item: ContentItem | null;
  onClose: () => void;
}

export const ContentModal: React.FC<ContentModalProps> = ({ item, onClose }) => {
  const navigate = useNavigate();
  const { isInMyList, toggleMyList } = useUserStore();

  if (!item) return null;
  const saved = isInMyList(item.id);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl rounded-xl overflow-hidden bg-[#181818] border border-white/15 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Backdrop */}
        <div
          className="relative h-56 sm:h-64 p-6 flex flex-col justify-end overflow-hidden"
          style={{
            background: `linear-gradient(135deg, ${item.posterGradient[0]}, ${item.posterGradient[1]} 60%, #181818)`,
          }}
        >
          {item.backdropUrl && (
            <img
              src={item.backdropUrl}
              alt={item.title}
              className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#181818] via-[#181818]/45 to-transparent pointer-events-none" />

          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 z-20 p-2 rounded-full bg-black/65 hover:bg-black/90 text-white transition"
            aria-label="닫기"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="relative z-10 space-y-2">
            {item.isLive && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-red-600 text-xs font-bold">
                <Radio className="w-3.5 h-3.5" />
                {item.liveStatus || 'LIVE'}
              </span>
            )}
            <h2 className="text-2xl sm:text-3xl font-black text-white drop-shadow">{item.title}</h2>
            <p className="text-xs sm:text-sm text-zinc-200">{item.subtitle}</p>
          </div>
        </div>

        {/* Details Body */}
        <div className="p-6 space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                onClose();
                navigate(`/watch/${item.id}`);
              }}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded bg-white text-black font-bold text-sm hover:bg-zinc-200 transition"
            >
              <Play className="w-4 h-4 fill-black" />
              재생하기
            </button>

            <button
              type="button"
              onClick={() => toggleMyList(item.id)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-white/10 hover:bg-white/20 text-white text-sm font-medium border border-white/15 transition"
            >
              {saved ? <Check className="w-4 h-4 text-emerald-400" /> : <Plus className="w-4 h-4" />}
              {saved ? '찜한 콘텐츠' : '내가 찜한 콘텐츠'}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs text-zinc-300">
            <span className="px-1.5 py-0.5 border border-zinc-500 rounded font-semibold">
              {item.rating}
            </span>
            <span>{item.year}</span>
            <span>·</span>
            <span>{item.durationLabel}</span>
            <span>·</span>
            <span className="text-emerald-400 font-semibold">{item.maxQuality} HLS ABR</span>
          </div>

          <p className="text-sm text-zinc-200 leading-relaxed">{item.description}</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-white/10 text-xs text-zinc-400">
            <div>
              <span className="text-zinc-500">장르: </span>
              <span className="text-zinc-200">{item.genres.join(', ')}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>{item.licenseNote}</span>
            </div>
            <div className="sm:col-span-2 font-mono text-[11px] text-zinc-400 bg-black/40 px-3 py-2 rounded border border-white/5 truncate">
              HLS Origin: {item.hlsUrl}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
