import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, Trash2 } from 'lucide-react';
import { useCatalogStore } from '../stores/useCatalogStore';
import { useUserStore } from '../stores/useUserStore';
import { ContentItem } from '../types/content';
import { ContentModal } from '../components/ContentModal';

export const MyListPage: React.FC = () => {
  const { myList, toggleMyList } = useUserStore();
  const getById = useCatalogStore((s) => s.getById);
  const [selectedItem, setSelectedItem] = useState<ContentItem | null>(null);
  const navigate = useNavigate();

  const items = myList
    .map((id) => getById(id))
    .filter((i): i is ContentItem => Boolean(i));

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 pt-24 pb-12 space-y-6">
      <h1 className="text-2xl sm:text-3xl font-black text-white">내가 찜한 콘텐츠</h1>

      {items.length === 0 ? (
        <div className="py-16 text-center bg-white/5 rounded-xl border border-white/10 space-y-2">
          <p className="text-base font-semibold text-white">아직 찜한 콘텐츠가 없습니다.</p>
          <p className="text-xs text-zinc-400">
            홈 화면이나 상세 모달에서 + 버튼을 눌러 관심 콘텐츠를 추가해 보세요.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {items.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelectedItem(item)}
              className="rounded-lg overflow-hidden bg-[#1a1a1a] border border-white/10 hover:border-white/30 cursor-pointer transition"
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
                <span className="relative z-10 self-start px-2 py-0.5 rounded bg-black/65 text-[10px] font-semibold">
                  {item.tag || item.maxQuality}
                </span>
                <div className="relative z-10 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleMyList(item.id);
                    }}
                    className="p-2 rounded-full bg-black/65 hover:bg-red-600 text-white transition"
                    title="찜 해제"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/watch/${item.id}`);
                    }}
                    className="p-2 rounded-full bg-white text-black"
                    title="재생"
                  >
                    <Play className="w-3.5 h-3.5 fill-black" />
                  </button>
                </div>
              </div>
              <div className="p-4">
                <h2 className="text-sm font-bold text-white truncate">{item.title}</h2>
                <p className="text-xs text-zinc-400 mt-0.5">{item.genres.join(' · ')}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      <ContentModal item={selectedItem} onClose={() => setSelectedItem(null)} />
    </div>
  );
};
