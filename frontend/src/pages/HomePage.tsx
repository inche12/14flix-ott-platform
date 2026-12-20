import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { ContentItem } from '../types/content';
import { useBrandStore } from '../stores/useBrandStore';
import { useUserStore } from '../stores/useUserStore';
import { useCatalogStore } from '../stores/useCatalogStore';
import { HeroBanner } from '../components/HeroBanner';
import { ContentCarousel } from '../components/ContentCarousel';
import { Top10Carousel } from '../components/Top10Carousel';
import { ContentModal } from '../components/ContentModal';
import { SkeletonRow } from '../components/SkeletonRow';

export const HomePage: React.FC = () => {
  const { brand, loaded } = useBrandStore();
  const { progressMap } = useUserStore();
  const { items, tmdbStatus, tmdbLoadedCount, getById } = useCatalogStore();
  const [selectedItem, setSelectedItem] = useState<ContentItem | null>(null);
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    const t = window.setTimeout(() => setInitialLoading(false), 200);
    return () => window.clearTimeout(t);
  }, []);

  const vodItems = items.filter((i) => i.type !== 'live');
  const liveItems = items.filter((i) => i.type === 'live');
  const heroItem =
    (tmdbStatus === 'connected' ? vodItems[0] : getById(brand.heroBanner.contentId)) ||
    vodItems[0] ||
    items[0];

  const continueWatching = Object.values(progressMap)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .map((p) => getById(p.contentId))
    .filter((i): i is ContentItem => Boolean(i));

  // Distribute items cleanly across rows so banners do not visually repeat
  const usedIds = new Set<string>();
  const pickDistinct = (predicate: (i: ContentItem) => boolean, limit = 12): ContentItem[] => {
    const primary = vodItems.filter((i) => predicate(i) && !usedIds.has(i.id)).slice(0, limit);
    primary.forEach((i) => usedIds.add(i.id));
    if (primary.length >= 4) return primary;
    return vodItems.filter(predicate).slice(0, limit);
  };

  const latestMovies = pickDistinct(
    (i) => i.type === 'movie' && (i.genres.includes('최신 영화') || !i.isTop10)
  );
  const animeItems = pickDistinct((i) => i.genres.includes('애니메이션'));
  const koreanSeriesItems = pickDistinct(
    (i) => i.genres.includes('한국 시리즈') || i.genres.includes('한국 영화')
  );
  const varietyItems = pickDistinct(
    (i) => i.genres.includes('예능') || i.genres.includes('코미디')
  );
  const sfActionItems = pickDistinct(
    (i) => i.genres.includes('블록버스터') || i.genres.includes('SF') || i.genres.includes('액션')
  );
  const familyItems = pickDistinct((i) => i.type === 'movie' && i.genres.includes('가족'));
  const usExcitingItems = pickDistinct(
    (i) => i.genres.includes('미국 영화') || i.genres.includes('호러') || i.genres.includes('스릴러')
  );

  return (
    <div className="pb-12">
      <HeroBanner item={heroItem} onMoreInfo={setSelectedItem} />

      <div className="mt-2 relative z-20 space-y-10 max-w-[1600px] mx-auto">
        {tmdbStatus === 'connected' ? (
          <div className="px-4 sm:px-6 lg:px-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/70 border border-emerald-500/30 text-[11px] text-emerald-300">
              <Sparkles className="w-3.5 h-3.5" />
              <span>TMDB 실시간 연동 중 · 최신 영화·시리즈·애니메이션 {tmdbLoadedCount}편 로드됨</span>
            </div>
          </div>
        ) : (
          <div className="px-4 sm:px-6 lg:px-10">
            <Link
              to="/settings"
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-[11px] text-zinc-200 transition"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>설정(/settings)에서 무료 TMDB API 키를 입력하면 최신 영화 공식 포스터·배너가 자동 적용됩니다 →</span>
            </Link>
          </div>
        )}

        {initialLoading || !loaded || tmdbStatus === 'loading' ? (
          <>
            <SkeletonRow />
            <SkeletonRow />
          </>
        ) : (
          <>
            {continueWatching.length > 0 && (
              <ContentCarousel
                title="시청 중인 콘텐츠"
                items={continueWatching}
                showProgress
                badgeMode="none"
                onSelectItem={setSelectedItem}
              />
            )}

            <Top10Carousel items={vodItems} onSelectItem={setSelectedItem} />

            <ContentCarousel
              title="최신 개봉 · 인기 영화"
              items={latestMovies}
              onSelectItem={setSelectedItem}
            />

            <ContentCarousel
              title="인기 애니메이션"
              items={animeItems}
              onSelectItem={setSelectedItem}
            />

            <ContentCarousel
              title="화제의 한국 시리즈 · 영화"
              items={koreanSeriesItems}
              badgeMode="all-watch-now"
              onSelectItem={setSelectedItem}
            />

            {varietyItems.length > 0 && (
              <ContentCarousel
                title="전 세계 예능 · 코미디가 다 모였다!"
                items={varietyItems}
                onSelectItem={setSelectedItem}
              />
            )}

            {brand.featureFlags.enableLiveStreaming && (
              <ContentCarousel
                title="실시간 LIVE 방송 · 네트워크 실험"
                items={liveItems}
                onSelectItem={setSelectedItem}
              />
            )}

            <ContentCarousel
              title="블록버스터 영화"
              items={sfActionItems}
              onSelectItem={setSelectedItem}
            />

            {familyItems.length > 0 && (
              <ContentCarousel
                title="가족이 함께 보기 좋은 영화"
                items={familyItems}
                onSelectItem={setSelectedItem}
              />
            )}

            {usExcitingItems.length > 0 && (
              <ContentCarousel
                title="흥미진진한 미국 영화 · 스릴러"
                items={usExcitingItems}
                onSelectItem={setSelectedItem}
              />
            )}
          </>
        )}
      </div>

      <ContentModal item={selectedItem} onClose={() => setSelectedItem(null)} />
    </div>
  );
};
