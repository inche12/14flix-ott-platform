import React, { useRef, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ContentItem } from '../types/content';
import { HoverPreviewCard } from './HoverPreviewCard';

interface Top10CarouselProps {
  title?: string;
  items: ContentItem[];
  onSelectItem: (item: ContentItem) => void;
}

export const Top10Carousel: React.FC<Top10CarouselProps> = ({
  title = '오늘 대한민국의 TOP 10 콘텐츠',
  items,
  onSelectItem,
}) => {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    dragFree: true,
    containScroll: 'trimSnaps',
    slidesToScroll: 2,
  });

  const [hovered, setHovered] = useState<{ item: ContentItem; rect: DOMRect } | null>(null);
  const openTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const ranked = items
    .filter((i) => i.isTop10 && i.top10Rank)
    .sort((a, b) => (a.top10Rank || 99) - (b.top10Rank || 99))
    .slice(0, 10);

  if (ranked.length === 0) return null;

  const handleEnter = (item: ContentItem, el: HTMLDivElement) => {
    if (window.innerWidth < 768) return;
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
    openTimerRef.current = window.setTimeout(() => {
      setHovered({ item, rect: el.getBoundingClientRect() });
    }, 320);
  };

  const handleLeave = () => {
    if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => setHovered(null), 140);
  };

  return (
    <section className="relative space-y-3 px-4 sm:px-6 lg:px-10 group/top10">
      <h2 className="text-base sm:text-xl font-bold tracking-tight text-white">{title}</h2>

      <div className="relative">
        <button
          type="button"
          onClick={() => emblaApi?.scrollPrev()}
          className="hidden md:flex items-center justify-center absolute -left-3 top-1/2 -translate-y-1/2 z-30 w-10 h-20 rounded-full bg-black/70 hover:bg-black/90 border border-white/15 text-white opacity-0 group-hover/top10:opacity-100 transition-opacity shadow-lg"
          aria-label="이전 TOP 10"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        <div className="overflow-hidden" ref={emblaRef}>
          <div className="flex gap-6 sm:gap-8">
            {ranked.map((item) => {
              const rank = item.top10Rank || 1;
              const isTwoDigit = rank >= 10;
              const svgW = isTwoDigit ? 164 : 112;
              const maskId = `top10-fade-${rank}-${item.id}`;

              return (
                <div
                  key={item.id}
                  onClick={() => onSelectItem(item)}
                  onMouseEnter={(e) => handleEnter(item, e.currentTarget)}
                  onMouseLeave={handleLeave}
                  className="flex-none flex items-end cursor-pointer group"
                >
                  {/* Full-Height Netflix-Style SVG Outlined Number with Soft Right-Edge Fade */}
                  <div
                    className={`relative z-0 shrink-0 h-[207px] sm:h-[234px] md:h-[252px] lg:h-[270px] flex items-end select-none pointer-events-none ${
                      isTwoDigit ? '-mr-9 sm:-mr-10' : '-mr-7 sm:-mr-8'
                    }`}
                  >
                    <svg
                      viewBox={`0 0 ${svgW} 210`}
                      className="h-full w-auto overflow-visible"
                      aria-hidden="true"
                    >
                      <defs>
                        <linearGradient id={maskId} x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="white" stopOpacity="1" />
                          <stop offset="68%" stopColor="white" stopOpacity="0.92" />
                          <stop offset="88%" stopColor="white" stopOpacity="0.45" />
                          <stop offset="100%" stopColor="white" stopOpacity="0.08" />
                        </linearGradient>
                        <mask id={`${maskId}-m`}>
                          <rect x="-10" y="-10" width={svgW + 20} height="230" fill={`url(#${maskId})`} />
                        </mask>
                      </defs>
                      <text
                        x={isTwoDigit ? 80 : 54}
                        y="196"
                        textAnchor="middle"
                        fill="#141414"
                        stroke="#6b6b6b"
                        strokeWidth="4.2"
                        strokeLinejoin="round"
                        fontFamily="'Arial Black', 'Impact', 'Pretendard', sans-serif"
                        fontWeight="900"
                        fontSize={isTwoDigit ? '184' : '212'}
                        letterSpacing={isTwoDigit ? '-14' : '-4'}
                        mask={`url(#${maskId}-m)`}
                      >
                        {rank}
                      </text>
                    </svg>
                  </div>

                  {/* Uniform-Size Poster Card with Soft Blurred Left Overlap Shadow */}
                  <div
                    className="relative z-10 w-[138px] sm:w-[156px] md:w-[168px] lg:w-[180px] shrink-0 aspect-[2/3] rounded-xl overflow-hidden border border-white/15 transition-transform duration-200 group-hover:scale-[1.03] flex flex-col justify-end shadow-[-18px_0_26px_rgba(0,0,0,0.92),0_12px_24px_rgba(0,0,0,0.65)]"
                    style={{
                      background: `linear-gradient(160deg, ${item.posterGradient[0]}, ${item.posterGradient[1]} 55%, ${item.posterGradient[2]})`,
                    }}
                  >
                    {item.posterUrl && (
                      <img
                        src={item.posterUrl}
                        alt={item.title}
                        loading="lazy"
                        className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
                      />
                    )}
                    {/* Subtle Left-Edge Blurred Vignette where Poster meets Number */}
                    <div className="absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-black/55 to-transparent pointer-events-none" />

                    <div className="relative z-10 p-2.5 bg-gradient-to-t from-black/95 via-black/55 to-transparent space-y-1.5 text-center">
                      <h3 className="text-xs sm:text-sm font-extrabold text-white leading-snug line-clamp-2 drop-shadow">
                        {item.title}
                      </h3>
                      <span className="inline-block bg-[#E50914] text-white px-2 py-0.5 rounded text-[10px] font-bold">
                        최신 등록
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => emblaApi?.scrollNext()}
          className="hidden md:flex items-center justify-center absolute -right-3 top-1/2 -translate-y-1/2 z-30 w-10 h-20 rounded-full bg-black/70 hover:bg-black/90 border border-white/15 text-white opacity-0 group-hover/top10:opacity-100 transition-opacity shadow-lg"
          aria-label="다음 TOP 10"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>

      {hovered && (
        <HoverPreviewCard
          item={hovered.item}
          anchorRect={hovered.rect}
          onMouseEnter={() => {
            if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
          }}
          onMouseLeave={() => {
            closeTimerRef.current = window.setTimeout(() => setHovered(null), 120);
          }}
          onOpenModal={(target) => {
            setHovered(null);
            onSelectItem(target);
          }}
        />
      )}
    </section>
  );
};
