import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import Hls from 'hls.js';
import { Play, Plus, Check, ThumbsUp, ChevronDown, Volume2, VolumeX, Radio } from 'lucide-react';
import { ContentItem } from '../types/content';
import { useUserStore } from '../stores/useUserStore';

interface HoverPreviewCardProps {
  item: ContentItem;
  anchorRect: DOMRect;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onOpenModal: (item: ContentItem) => void;
}

function getAgeBadgeColor(rating: string): string {
  if (rating.includes('19')) return 'bg-[#D9232E] text-white';
  if (rating.includes('15')) return 'bg-[#E58E26] text-white';
  if (rating.includes('12')) return 'bg-[#EAB308] text-black';
  return 'bg-emerald-600 text-white';
}

export const HoverPreviewCard: React.FC<HoverPreviewCardProps> = ({
  item,
  anchorRect,
  onMouseEnter,
  onMouseLeave,
  onOpenModal,
}) => {
  const navigate = useNavigate();
  const { isInMyList, toggleMyList } = useUserStore();
  const [liked, setLiked] = useState(false);
  const [muted, setMuted] = useState(true);
  const [videoReady, setVideoReady] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const saved = isInMyList(item.id);

  // Attempt muted mini HLS preview playback; gracefully stays on artwork if origin is offline
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !item.hlsUrl || (item.isLive && item.liveStatus === 'ENDED')) return;

    let hls: Hls | null = null;
    if (Hls.isSupported()) {
      hls = new Hls({
        maxBufferLength: 6,
        maxMaxBufferLength: 10,
        startLevel: 0,
      });
      hls.loadSource(item.hlsUrl);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        video.muted = true;
        video
          .play()
          .then(() => setVideoReady(true))
          .catch(() => setVideoReady(false));
      });
      hls.on(Hls.Events.ERROR, (_ev, data) => {
        if (data.fatal) {
          setVideoReady(false);
          hls?.destroy();
        }
      });
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = item.hlsUrl;
      video.muted = true;
      video
        .play()
        .then(() => setVideoReady(true))
        .catch(() => setVideoReady(false));
    }

    return () => {
      if (hls) hls.destroy();
    };
  }, [item.hlsUrl, item.isLive, item.liveStatus]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = muted;
    }
  }, [muted]);

  // Compute floating position clamped inside viewport
  const cardWidth = Math.min(350, Math.max(300, anchorRect.width * 1.32));
  const centerX = anchorRect.left + anchorRect.width / 2;
  const clampedLeft = Math.max(16, Math.min(window.innerWidth - cardWidth - 16, centerX - cardWidth / 2));
  const top = Math.max(72, anchorRect.top + window.scrollY - 26);

  return createPortal(
    <div
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      style={{
        position: 'absolute',
        top,
        left: clampedLeft,
        width: cardWidth,
      }}
      className="z-[90] rounded-xl overflow-hidden bg-[#181818] border border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.85)] transition-all duration-200 animate-in fade-in zoom-in-95"
    >
      {/* Top 16:9 Mini Preview Media Area */}
      <div
        onClick={() => navigate(`/watch/${item.id}`)}
        className="relative aspect-video w-full overflow-hidden cursor-pointer bg-black"
        style={{
          background: `linear-gradient(135deg, ${item.posterGradient[0]}, ${item.posterGradient[1]} 65%, ${item.posterGradient[2]})`,
        }}
      >
        {item.backdropUrl && (
          <img
            src={item.backdropUrl}
            alt={item.title}
            className={`absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 scale-105 ${
              videoReady ? 'opacity-0' : 'opacity-100'
            }`}
          />
        )}

        <video
          ref={videoRef}
          playsInline
          muted={muted}
          loop
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
            videoReady ? 'opacity-100' : 'opacity-0'
          }`}
        />

        <div className="absolute inset-0 bg-gradient-to-t from-[#181818] via-transparent to-black/25 pointer-events-none" />

        {/* TOP 10 or LIVE Badge */}
        {item.isTop10 && (
          <div className="absolute top-0 left-2.5 bg-[#E50914] text-white px-1.5 py-1 rounded-b text-[10px] font-black leading-none text-center shadow">
            <div>TOP</div>
            <div className="text-xs">10</div>
          </div>
        )}
        {item.isLive && (
          <div className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 bg-red-600 text-white px-2 py-0.5 rounded text-[10px] font-bold">
            <Radio className="w-3 h-3 animate-pulse" />
            LIVE
          </div>
        )}

        {/* Title & Mute Toggle */}
        <div className="absolute inset-x-3 bottom-2.5 flex items-end justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-base font-black text-white truncate drop-shadow-md">
              {item.title}
            </h3>
          </div>
          {videoReady && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setMuted((m) => !m);
              }}
              className="p-1.5 rounded-full bg-black/60 hover:bg-black/85 border border-white/30 text-white shrink-0 transition"
              aria-label="음소거 전환"
            >
              {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>
      </div>

      {/* Bottom Netflix-style Action & Metadata Drawer */}
      <div className="p-4 space-y-3 bg-[#181818]">
        {/* Circular Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate(`/watch/${item.id}`)}
            className="w-9 h-9 rounded-full bg-white hover:bg-zinc-200 text-black flex items-center justify-center transition shadow"
            title="재생"
          >
            <Play className="w-4 h-4 fill-black ml-0.5" />
          </button>

          <button
            type="button"
            onClick={() => toggleMyList(item.id)}
            className="w-9 h-9 rounded-full bg-[#262626] hover:border-white border border-zinc-500 text-white flex items-center justify-center transition"
            title={saved ? '내가 찜한 콘텐츠에서 삭제' : '내가 찜한 콘텐츠에 추가'}
          >
            {saved ? (
              <Check className="w-4 h-4 text-emerald-400" />
            ) : (
              <Plus className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setLiked((v) => !v)}
            className={`w-9 h-9 rounded-full border flex items-center justify-center transition ${
              liked
                ? 'bg-white/20 border-white text-white'
                : 'bg-[#262626] border-zinc-500 text-zinc-200 hover:border-white'
            }`}
            title="좋아요"
          >
            <ThumbsUp className={`w-4 h-4 ${liked ? 'fill-white' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => onOpenModal(item)}
            className="ml-auto w-9 h-9 rounded-full bg-[#262626] hover:border-white border border-zinc-500 text-white flex items-center justify-center transition"
            title="상세 정보"
          >
            <ChevronDown className="w-4 h-4" />
          </button>
        </div>

        {/* Metadata Row (Type, Age Badge, Duration, HD) */}
        <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-300">
          <span className="font-semibold text-white">
            {item.type === 'movie' ? '영화' : item.type === 'live' ? 'LIVE' : '시리즈'}
          </span>
          <span
            className={`px-1.5 py-0.5 rounded text-[10px] font-black leading-none ${getAgeBadgeColor(
              item.rating
            )}`}
          >
            {item.rating.replace('+', '')}
          </span>
          <span className="text-zinc-300">{item.durationLabel}</span>
          <span className="px-1.5 py-0.5 border border-zinc-500 rounded text-[10px] font-semibold text-zinc-300 leading-none">
            HD
          </span>
        </div>

        {/* Genre Tags */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-200">
          {item.genres.slice(0, 3).map((genre, idx) => (
            <React.Fragment key={genre}>
              {idx > 0 && <span className="text-zinc-500">·</span>}
              <span>{genre}</span>
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>,
    document.body
  );
};
