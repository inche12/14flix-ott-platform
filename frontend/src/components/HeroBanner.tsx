import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, Radio, Megaphone, Volume2, VolumeX, Pause } from 'lucide-react';
import { ContentItem } from '../types/content';
import { useBrandStore } from '../stores/useBrandStore';
import { useCatalogStore } from '../stores/useCatalogStore';
import { fetchTmdbTrailerKey } from '../services/tmdbService';

interface HeroBannerProps {
  item: ContentItem;
  onMoreInfo: (item: ContentItem) => void;
}

const YT_EMBED_BASE = ['https://', 'www.youtube-nocookie.com', '/embed/'].join('');

export const HeroBanner: React.FC<HeroBannerProps> = ({ item, onMoreInfo }) => {
  const navigate = useNavigate();
  const { brand } = useBrandStore();
  const tmdbKey = useCatalogStore((s) => s.tmdbKey);

  const [trailerKey, setTrailerKey] = useState<string | null>(null);
  const [previewActive, setPreviewActive] = useState(false);
  const [previewPaused, setPreviewPaused] = useState(false);
  const [muted, setMuted] = useState(true);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    let cancelled = false;
    setTrailerKey(null);
    setPreviewActive(false);
    setPreviewPaused(false);
    setMuted(true);

    if (!tmdbKey) return;

    fetchTmdbTrailerKey(item.id, tmdbKey).then((key) => {
      if (cancelled || !key) return;
      setTrailerKey(key);
      // Slight delay so backdrop paints cleanly first, then cross-fade into trailer preview
      window.setTimeout(() => {
        if (!cancelled) setPreviewActive(true);
      }, 1000);
    });

    return () => {
      cancelled = true;
    };
  }, [item.id, tmdbKey]);

  const sendYtCommand = (func: string) => {
    iframeRef.current?.contentWindow?.postMessage(
      JSON.stringify({ event: 'command', func, args: '' }),
      '*'
    );
  };

  const handleToggleMute = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    sendYtCommand(nextMuted ? 'mute' : 'unMute');
  };

  const handleTogglePreview = () => {
    if (previewPaused) {
      setPreviewPaused(false);
      setPreviewActive(true);
      sendYtCommand('playVideo');
    } else {
      setPreviewPaused(true);
      sendYtCommand('pauseVideo');
    }
  };

  const embedUrl = trailerKey
    ? `${YT_EMBED_BASE}${trailerKey}?autoplay=1&mute=1&controls=0&loop=1&playlist=${trailerKey}&modestbranding=1&rel=0&playsinline=1&iv_load_policy=3&enablejsapi=1`
    : null;

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 pt-20 pb-6">
      <section
        className="relative w-full min-h-[56vh] md:min-h-[64vh] rounded-2xl overflow-hidden flex items-end border border-white/10 shadow-2xl"
        style={{
          background: `radial-gradient(circle at 72% 30%, ${item.posterGradient[0]} 0%, ${item.posterGradient[1]} 45%, ${item.posterGradient[2]} 100%)`,
        }}
      >
        {/* Static High-Res Backdrop (always present as instant layer / fallback) */}
        {item.backdropUrl && (
          <img
            src={item.backdropUrl}
            alt={item.title}
            className={`absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none transition-opacity duration-700 ${
              previewActive && !previewPaused ? 'opacity-25' : 'opacity-100'
            }`}
          />
        )}

        {/* Auto-Playing Muted Hero Trailer Preview (Hero Preview Only — Full Playback Uses Real HLS) */}
        {embedUrl && !previewPaused && (
          <div
            className={`absolute inset-0 overflow-hidden pointer-events-none transition-opacity duration-1000 ${
              previewActive ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <iframe
              ref={iframeRef}
              src={embedUrl}
              title={`${item.title} 공식 예고편 미리보기`}
              allow="autoplay; encrypted-media; picture-in-picture"
              className="w-full h-full scale-[1.32] object-cover border-0"
            />
          </div>
        )}

        {/* Netflix-style Soft Left & Bottom Vignettes */}
        <div className="absolute inset-0 hero-vignette-left pointer-events-none" />
        <div className="absolute inset-0 hero-vignette-bottom pointer-events-none" />

        {/* Content Overlay */}
        <div className="relative z-10 w-full p-6 sm:p-10 lg:p-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-xl space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold tracking-widest uppercase">
              <span
                className="text-base font-black"
                style={{ color: 'var(--brand-primary)' }}
              >
                {brand.shortName}
              </span>
              <span className="text-zinc-200">
                {item.type === 'movie' ? '영화' : item.type === 'live' ? 'LIVE' : '시리즈'}
              </span>
              {item.isLive && <Radio className="w-3.5 h-3.5 text-red-500 animate-pulse" />}
              {trailerKey && previewActive && !previewPaused && (
                <span className="ml-1 px-2 py-0.5 rounded-full bg-white/15 text-[10px] font-semibold text-zinc-100 backdrop-blur-sm">
                  예고편 미리보기 중
                </span>
              )}
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight text-white drop-shadow-lg">
              {item.title}
            </h1>

            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-zinc-200 font-medium">
              <span>{item.type === 'movie' ? '영화' : '시리즈'}</span>
              <span>·</span>
              <span>{item.genres.slice(0, 2).join(', ')}</span>
              <span>·</span>
              <span>{item.year}</span>
              <span>·</span>
              <span className="px-1.5 py-0.5 rounded bg-[#D9232E] text-white text-[11px] font-black leading-none">
                {item.rating.replace('+', '')}
              </span>
            </div>

            <p className="text-sm sm:text-base text-zinc-100 leading-relaxed line-clamp-3 drop-shadow">
              {item.description}
            </p>

            {/* Pill-shaped 2026 Netflix CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => navigate(`/watch/${item.id}`)}
                className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-white text-black font-bold text-sm sm:text-base hover:bg-zinc-200 transition shadow-lg"
              >
                <Play className="w-5 h-5 fill-black" />
                <span>{brand.heroBanner.ctaLabel}</span>
              </button>

              <button
                type="button"
                onClick={() => onMoreInfo(item)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/20 hover:bg-white/30 text-white font-semibold text-sm sm:text-base backdrop-blur-md transition"
              >
                <span>{brand.heroBanner.secondaryLabel}</span>
              </button>
            </div>
          </div>

          {/* Bottom-Right Trailer Controls & Feature Highlight Pill */}
          <div className="flex items-center gap-2.5 self-end shrink-0">
            {trailerKey && (
              <>
                <button
                  type="button"
                  onClick={handleToggleMute}
                  className="w-10 h-10 rounded-full bg-black/60 hover:bg-black/85 border border-white/30 text-white flex items-center justify-center backdrop-blur-md transition"
                  title={muted ? '예고편 소리 켜기' : '음소거'}
                >
                  {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={handleTogglePreview}
                  className="w-10 h-10 rounded-full bg-black/60 hover:bg-black/85 border border-white/30 text-white flex items-center justify-center backdrop-blur-md transition"
                  title={previewPaused ? '미리보기 다시 재생' : '미리보기 멈추기'}
                >
                  {previewPaused ? (
                    <Play className="w-4 h-4 fill-white ml-0.5" />
                  ) : (
                    <Pause className="w-4 h-4" />
                  )}
                </button>
              </>
            )}

            <div className="hidden lg:inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-black/65 backdrop-blur-md border border-white/10 text-xs font-semibold text-zinc-100">
              <Megaphone className="w-4 h-4 text-[#E50914]" />
              <span>{brand.heroBanner.badge}</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
