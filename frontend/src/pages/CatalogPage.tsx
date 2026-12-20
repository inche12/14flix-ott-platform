import React, { useState } from 'react';
import { ContentItem, ContentType } from '../types/content';
import { useCatalogStore } from '../stores/useCatalogStore';
import { ContentModal } from '../components/ContentModal';
import { ContentCarousel } from '../components/ContentCarousel';
import { Top10Carousel } from '../components/Top10Carousel';
import { Play } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface CatalogPageProps {
  type: Exclude<ContentType, 'live'>;
  title: string;
}

export const CatalogPage: React.FC<CatalogPageProps> = ({ type, title }) => {
  const navigate = useNavigate();
  const catalogItems = useCatalogStore((s) => s.items);
  const [selectedGenre, setSelectedGenre] = useState<string>('전체');
  const [selectedItem, setSelectedItem] = useState<ContentItem | null>(null);

  const items = catalogItems.filter((i) => i.type === type);
  const genres = ['전체', ...Array.from(new Set(items.flatMap((i) => i.genres))).slice(0, 12)];
  const filtered =
    selectedGenre === '전체' ? items : items.filter((i) => i.genres.includes(selectedGenre));

  // Build ranked Top 10 slice for this catalog type
  const top10ForType = items.slice(0, 10).map((item, idx) => ({
    ...item,
    isTop10: true,
    top10Rank: idx + 1,
  }));

  const blockbuster = items.filter(
    (i) => i.genres.includes('블록버스터') || i.genres.includes('액션') || i.genres.includes('SF')
  );
  const family = items.filter(
    (i) => i.genres.includes('가족') || i.genres.includes('애니메이션')
  );
  const horror = items.filter(
    (i) => i.genres.includes('호러') || i.genres.includes('스릴러')
  );
  const indie = items.filter(
    (i) => i.genres.includes('인디') || i.genres.includes('드라마')
  );
  const korean = items.filter(
    (i) => i.genres.includes('한국 시리즈') || i.genres.includes('한국 영화')
  );

  return (
    <div className="pt-24 pb-12 space-y-8">
      {/* Header + Genre Filter Pills */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-black text-white">{title}</h1>
        <div className="flex flex-wrap gap-2">
          {genres.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setSelectedGenre(g)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                selectedGenre === g
                  ? 'bg-white text-black'
                  : 'bg-white/10 text-zinc-300 hover:bg-white/20'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {/* Netflix-Style Category Rows when '전체' is active */}
      {selectedGenre === '전체' ? (
        <div className="max-w-[1600px] mx-auto space-y-10">
          <Top10Carousel
            title={`오늘 대한민국의 TOP 10 ${title}`}
            items={top10ForType}
            onSelectItem={setSelectedItem}
          />

          {blockbuster.length > 0 && (
            <ContentCarousel
              title={`블록버스터 ${title}`}
              items={blockbuster}
              onSelectItem={setSelectedItem}
            />
          )}

          {family.length > 0 && (
            <ContentCarousel
              title={`가족이 함께 보기 좋은 ${title}`}
              items={family}
              onSelectItem={setSelectedItem}
            />
          )}

          {horror.length > 0 && (
            <ContentCarousel
              title={`호러 · 스릴러 ${title}`}
              items={horror}
              onSelectItem={setSelectedItem}
            />
          )}

          {indie.length > 0 && (
            <ContentCarousel
              title={`인디 · 드라마 ${title}`}
              items={indie}
              onSelectItem={setSelectedItem}
            />
          )}

          {korean.length > 0 && (
            <ContentCarousel
              title={`화제의 한국 ${title}`}
              items={korean}
              badgeMode="all-watch-now"
              onSelectItem={setSelectedItem}
            />
          )}
        </div>
      ) : (
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {filtered.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelectedItem(item)}
              className="group rounded-lg overflow-hidden bg-[#1b1b1b] border border-white/10 hover:border-white/30 cursor-pointer transition"
            >
              <div
                className="aspect-video p-4 flex flex-col justify-between relative overflow-hidden"
                style={{
                  background: `linear-gradient(135deg, ${item.posterGradient[0]}, ${item.posterGradient[1]} 65%, ${item.posterGradient[2]})`,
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
                <span className="relative z-10 self-start px-2 py-0.5 rounded bg-black/65 text-[10px] font-semibold text-zinc-100">
                  {item.tag || item.maxQuality}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/watch/${item.id}`);
                  }}
                  className="relative z-10 self-end p-2.5 rounded-full bg-white text-black opacity-90 group-hover:scale-110 transition"
                  aria-label="재생"
                >
                  <Play className="w-4 h-4 fill-black" />
                </button>
              </div>
              <div className="p-4 space-y-1.5">
                <h2 className="text-sm font-bold text-white truncate">{item.title}</h2>
                <p className="text-xs text-zinc-400">
                  {item.year} · {item.durationLabel} · {item.genres.join(', ')}
                </p>
                <p className="text-xs text-zinc-300 line-clamp-2 pt-1">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      <ContentModal item={selectedItem} onClose={() => setSelectedItem(null)} />
    </div>
  );
};
