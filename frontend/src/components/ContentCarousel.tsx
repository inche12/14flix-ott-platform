import React, { useRef, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight, Radio } from 'lucide-react';
import { ContentItem } from '../types/content';
import { useUserStore } from '../stores/useUserStore';
import { HoverPreviewCard } from './HoverPreviewCard';

interface ContentCarouselProps {
  title: string;
  items: ContentItem[];
  showProgress?: boolean;
  badgeMode?: 'sparse' | 'all-watch-now' | 'none';
  onSelectItem: (item: ContentItem) => void;
}

function getBadgeStyle(
  mode: 'sparse' | 'all-watch-now' | 'none',
  rowTitle: string,
  item: ContentItem
): 'none' | 'tag-only' | 'watch-now' {
  if (mode === 'none') return 'none';
  if (mode === 'all-watch-now') return 'watch-now';
  if (!item.tag) return 'none';

  // Deterministic hash so badges appear organically & sparsely across rows like Netflix
  const key = `${rowTitle}:${item.id}`;
  let h = 0;
  for (let i = 0; i < key.length; i += 1) {
    h = (h * 31 + key.charCodeAt(i)) | 0;
  }
  const bucket = Math.abs(h) % 10;
  if (bucket === 1 || bucket === 6) return 'watch-now';
  if (bucket === 3 || bucket === 8) return 'tag-only';
  return 'none';
}

export const ContentCarousel: React.FC<ContentCarouselProps> = ({
  title,
  items,
  showProgress = false,
  badgeMode = 'sparse',
  onSelectItem,
}) => {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    dragFree: true,
    containScroll: 'trimSnaps',
    slidesToScroll: 2,
  });
  const { getProgress } = useUserStore();

  const [hovered, setHovered] = useState<{ item: ContentItem; rect: DOMRect } | null>(null);
  const openTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  if (items.length === 0) return null;

  const handleCardEnter = (item: ContentItem, el: HTMLDivElement) => {
    // Only trigger floating hover preview on pointer/desktop screens
    if (window.innerWidth < 768) return;
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    if (openTimerRef.current) window.clearTimeout(openTimerRef.current);

    openTimerRef.current = window.setTimeout(() => {
      const rect = el.getBoundingClientRect();
      setHovered({ item, rect });
    }, 300);
  };

  const handleCardLeave = () => {
    if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      setHovered(null);
    }, 140);
  };

  const handlePreviewEnter = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
  };

  const handlePreviewLeave = () => {
    closeTimerRef.current = window.setTimeout(() => {
      setHovered(null);
    }, 120);
  };

  return (
    <section className="relative space-y-3 px-4 sm:px-6 lg:px-10 group/row">
      <h2 className="text-base sm:text-xl font-bold tracking-tight text-white">{title}</h2>

      <div className="relative">
        {/* Left Floating Edge Swipe Button */}
        <button
          type="button"
          onClick={() => emblaApi?.scrollPrev()}
          className="hidden md:flex items-center justify-center absolute -left-3 top-1/2 -translate-y-1/2 z-30 w-10 h-20 rounded-full bg-black/70 hover:bg-black/90 border border-white/15 text-white opacity-0 group-hover/row:opacity-100 transition-opacity shadow-lg"
          aria-label="이전 목록"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        {/* Embla Touch & Mouse Swipe Viewport */}
        <div className="overflow-hidden" ref={emblaRef}>
          <div className="flex gap-3 sm:gap-3.5">
            {items.map((item) => {
              const prog = showProgress ? getProgress(item.id) : undefined;
              const pct =
                prog && prog.durationSec > 0
                  ? Math.min(100, Math.round((prog.positionSec / prog.durationSec) * 100))
                  : 0;
              const badgeStyle = getBadgeStyle(badgeMode, title, item);

              return (
                <div
                  key={item.id}
                  className="flex-[0_0_70%] sm:flex-[0_0_40%] md:flex-[0_0_28%] lg:flex-[0_0_23%] xl:flex-[0_0_22%] min-w-0"
                >
                  <div
                    onClick={() => onSelectItem(item)}
                    onMouseEnter={(e) => handleCardEnter(item, e.currentTarget)}
                    onMouseLeave={handleCardLeave}
                    className="relative aspect-video rounded-lg overflow-hidden cursor-pointer border border-white/10 transition duration-200 hover:border-white/30"
                    style={{
                      background: `linear-gradient(135deg, ${item.posterGradient[0]}, ${item.posterGradient[1]} 60%, ${item.posterGradient[2]})`,
                    }}
                  >
                    {item.backdropUrl && (
                      <img
                        src={item.backdropUrl}
                        alt={item.title}
                        loading="lazy"
                        className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
                      />
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent pointer-events-none" />

                    {/* Top-Left Red TOP 10 Ribbon or LIVE Badge */}
                    {item.isTop10 && !item.isLive && (
                      <div className="absolute top-0 left-2 bg-[#E50914] text-white px-1.5 py-1 rounded-b text-[9px] font-black leading-none text-center shadow z-10">
                        <div>TOP</div>
                        <div className="text-[11px]">10</div>
                      </div>
                    )}

                    {item.isLive && (
                      <span
                        className={`absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold z-10 ${
                          item.liveStatus === 'LIVE'
                            ? 'bg-red-600 text-white'
                            : 'bg-zinc-700 text-zinc-200'
                        }`}
                      >
                        <Radio className="w-2.5 h-2.5 animate-pulse" />
                        {item.liveStatus || 'LIVE'}
                      </span>
                    )}

                    {/* Bottom Title & Netflix-style Red/White Tag Pill */}
                    <div className="absolute inset-x-0 bottom-0 p-2.5 flex flex-col items-start gap-1.5 z-10">
                      <h3 className="text-sm font-extrabold text-white truncate w-full drop-shadow">
                        {item.title}
                      </h3>

                      {badgeStyle === 'watch-now' && (
                        <div className="inline-flex items-center rounded overflow-hidden text-[10px] font-bold shadow">
                          <span className="bg-[#E50914] text-white px-2 py-0.5">
                            {item.tag || '새로운 에피소드'}
                          </span>
                          <span className="bg-white text-black px-2 py-0.5">지금 시청하기</span>
                        </div>
                      )}

                      {badgeStyle === 'tag-only' && item.tag && (
                        <div className="inline-flex items-center rounded overflow-hidden text-[10px] font-bold shadow">
                          <span className="bg-[#E50914] text-white px-2 py-0.5">{item.tag}</span>
                        </div>
                      )}
                    </div>

                    {/* Continue Watching Progress Bar */}
                    {showProgress && pct > 0 && (
                      <div className="absolute bottom-0 inset-x-0 h-1 bg-white/25 z-20">
                        <div
                          className="h-full"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: 'var(--brand-primary)',
                          }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Floating Edge Swipe Button */}
        <button
          type="button"
          onClick={() => emblaApi?.scrollNext()}
          className="hidden md:flex items-center justify-center absolute -right-3 top-1/2 -translate-y-1/2 z-30 w-10 h-20 rounded-full bg-black/70 hover:bg-black/90 border border-white/15 text-white opacity-0 group-hover/row:opacity-100 transition-opacity shadow-lg"
          aria-label="다음 목록"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>

      {/* Floating Netflix Hover Mini Preview Portal */}
      {hovered && (
        <HoverPreviewCard
          item={hovered.item}
          anchorRect={hovered.rect}
          onMouseEnter={handlePreviewEnter}
          onMouseLeave={handlePreviewLeave}
          onOpenModal={(target) => {
            setHovered(null);
            onSelectItem(target);
          }}
        />
      )}
    </section>
  );
};
