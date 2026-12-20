import React, { useMemo, useState } from 'react';
import { Search as SearchIcon, Play } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCatalogStore } from '../stores/useCatalogStore';
import { ContentItem } from '../types/content';
import { ContentModal } from '../components/ContentModal';

export const SearchPage: React.FC = () => {
  const items = useCatalogStore((s) => s.items);
  const [query, setQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<ContentItem | null>(null);
  const navigate = useNavigate();

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.genres.some((g) => g.toLowerCase().includes(q))
    );
  }, [items, query]);

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 pt-24 pb-12 space-y-6">
      <div className="relative max-w-xl">
        <SearchIcon className="w-5 h-5 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="영화, 시리즈, 애니메이션, 장르 검색..."
          className="w-full pl-12 pr-4 py-3 rounded-lg bg-[#1f1f1f] border border-white/15 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-white/40"
          autoFocus
        />
      </div>

      {results.length === 0 ? (
        <div className="py-16 text-center text-zinc-400 bg-white/5 rounded-xl border border-white/10">
          <p className="text-base font-semibold text-white">검색 결과가 없습니다.</p>
          <p className="text-xs mt-1">다른 제목이나 장르(애니메이션, 액션, SF, LIVE)로 검색해 보세요.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {results.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelectedItem(item)}
              className="rounded-lg overflow-hidden bg-[#1a1a1a] border border-white/10 hover:border-white/30 cursor-pointer transition"
            >
              <div
                className="aspect-video p-3.5 flex flex-col justify-between relative overflow-hidden"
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
                <span className="relative z-10 self-start px-2 py-0.5 rounded bg-black/65 text-[10px] font-semibold">
                  {item.isLive ? 'LIVE' : item.tag || item.maxQuality}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/watch/${item.id}`);
                  }}
                  className="relative z-10 self-end p-2 rounded-full bg-white text-black"
                  aria-label="재생"
                >
                  <Play className="w-3.5 h-3.5 fill-black" />
                </button>
              </div>
              <div className="p-3.5">
                <h2 className="text-sm font-bold text-white truncate">{item.title}</h2>
                <p className="text-xs text-zinc-400 mt-0.5 truncate">
                  {item.genres.join(' · ')}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      <ContentModal item={selectedItem} onClose={() => setSelectedItem(null)} />
    </div>
  );
};
