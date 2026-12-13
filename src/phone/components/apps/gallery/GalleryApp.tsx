import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Heart } from 'lucide-react';
import { GalleryItem } from '../../../types';
import { vibrate, playTapSound } from '../../../utils/haptics';
import {
  DEFAULT_GALLERY_FAVORITES,
  GALLERY_FAVORITES_STORAGE_KEY,
  GALLERY_ITEMS,
  REAL_GALLERY_PHOTOS,
} from './galleryData';
import { PhotoViewerModal } from './PhotoViewerModal';

interface GalleryAppProps {
  onBack: () => void;
}

function loadStoredFavorites(): Record<string, boolean> {
  if (typeof window === 'undefined' || !window.localStorage) {
    return DEFAULT_GALLERY_FAVORITES;
  }
  try {
    const raw = window.localStorage.getItem(GALLERY_FAVORITES_STORAGE_KEY);
    if (!raw) return DEFAULT_GALLERY_FAVORITES;
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null ? parsed : DEFAULT_GALLERY_FAVORITES;
  } catch {
    return DEFAULT_GALLERY_FAVORITES;
  }
}

export const GalleryApp: React.FC<GalleryAppProps> = ({ onBack }) => {
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [showInfo, setShowInfo] = useState(false);
  const [isFavorited, setIsFavorited] = useState<Record<string, boolean>>(loadStoredFavorites);
  const [knockCount, setKnockCount] = useState(0);
  const [filterMode, setFilterMode] = useState<'all' | 'favorites'>('all');

  useEffect(() => {
    try {
      window.localStorage.setItem(GALLERY_FAVORITES_STORAGE_KEY, JSON.stringify(isFavorited));
    } catch {
      // Ignore storage errors
    }
  }, [isFavorited]);

  useEffect(() => {
    const handleReset = () => {
      setIsFavorited(DEFAULT_GALLERY_FAVORITES);
      setKnockCount(0);
      try {
        window.localStorage.removeItem(GALLERY_FAVORITES_STORAGE_KEY);
      } catch {
        // Ignore
      }
    };
    window.addEventListener('ios18_quest_reset', handleReset);
    return () => window.removeEventListener('ios18_quest_reset', handleReset);
  }, []);

  const favoriteCount = useMemo(
    () => REAL_GALLERY_PHOTOS.filter((item) => Boolean(isFavorited[item.id])).length,
    [isFavorited]
  );

  const visibleItems = useMemo(
    () =>
      filterMode === 'favorites'
        ? REAL_GALLERY_PHOTOS.filter((item) => Boolean(isFavorited[item.id]))
        : GALLERY_ITEMS,
    [filterMode, isFavorited]
  );

  const viewerPhotos = useMemo(
    () =>
      filterMode === 'favorites'
        ? REAL_GALLERY_PHOTOS.filter((item) => Boolean(isFavorited[item.id]))
        : REAL_GALLERY_PHOTOS,
    [filterMode, isFavorited]
  );

  const selectedItem = useMemo(
    () => GALLERY_ITEMS.find((i) => i.id === selectedItemId) ?? null,
    [selectedItemId]
  );

  const selectedPhotoIndex = useMemo(() => {
    if (!selectedItem || selectedItem.isEasterEgg) return -1;
    return viewerPhotos.findIndex((p) => p.id === selectedItem.id);
  }, [selectedItem, viewerPhotos]);

  const handleOpenPhoto = (item: GalleryItem) => {
    vibrate(20);
    playTapSound(520, 0.04);
    setSelectedItemId(item.id);
  };

  const closeViewer = () => {
    vibrate(15);
    setSelectedItemId(null);
    setShowInfo(false);
    setKnockCount(0);
  };

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    vibrate(25);
    playTapSound(750, 0.05);
    setIsFavorited((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleDoorKnock = () => {
    setKnockCount((prev) => Math.min(3, prev + 1));
  };

  const handleResetDoor = () => {
    setKnockCount(0);
  };

  return (
    <div
      data-testid="gallery-app"
      className="relative w-full h-full flex flex-col bg-[#000000] text-white select-none z-30 overflow-hidden font-sans"
    >
      {/* Clean iOS Photos Navigation Bar */}
      <header className="shrink-0 flex items-center justify-between px-4 h-[46px] bg-black/85 backdrop-blur-xl border-b border-white/[0.08] z-20">
        <button
          type="button"
          onClick={() => {
            vibrate(15);
            playTapSound(400, 0.04);
            onBack();
          }}
          aria-label="Закрыть галерею"
          className="flex items-center gap-0.5 text-[#0a84ff] text-[15px] font-normal active:opacity-55 -ml-1.5 cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5 stroke-[2.3]" />
          <span>Домой</span>
        </button>

        <span className="text-[15px] font-semibold tracking-tight">Фото</span>

        <span className="text-[12.5px] text-white/45 tabular-nums w-[62px] text-right">
          {filterMode === 'favorites' ? `${favoriteCount} избр.` : `${REAL_GALLERY_PHOTOS.length} фото`}
        </span>
      </header>

      {/* Native iOS Segmented Filter Control */}
      <div className="shrink-0 flex justify-center py-2.5 px-4 bg-black">
        <div className="grid grid-cols-2 w-full max-w-[260px] p-[2px] rounded-[10px] bg-[#1c1c1e] text-[13px] font-medium text-white/60">
          <button
            type="button"
            data-testid="gallery-filter-all"
            onClick={() => {
              vibrate(10);
              playTapSound(480, 0.03);
              setFilterMode('all');
            }}
            className={`py-1.5 px-3 rounded-[8px] transition-colors cursor-pointer ${
              filterMode === 'all' ? 'bg-[#3a3a3c] text-white' : 'hover:text-white/85'
            }`}
          >
            Все фото
          </button>

          <button
            type="button"
            data-testid="gallery-filter-favorites"
            onClick={() => {
              vibrate(10);
              playTapSound(540, 0.03);
              setFilterMode('favorites');
            }}
            className={`py-1.5 px-3 rounded-[8px] transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
              filterMode === 'favorites' ? 'bg-[#3a3a3c] text-white' : 'hover:text-white/85'
            }`}
          >
            <Heart
              className={`w-3.5 h-3.5 ${
                filterMode === 'favorites' ? 'text-[#ff453a] fill-[#ff453a]' : 'text-white/50'
              }`}
            />
            <span>Избранное</span>
          </button>
        </div>
      </div>

      {/* Borderless Apple Photos Grid */}
      <div className="flex-1 min-h-0 overflow-y-auto px-3 pt-1 pb-10 space-y-3 overscroll-contain touch-pan-y">
        <div className="px-1 flex items-baseline justify-between">
          <div>
            <h2 className="text-[20px] font-bold tracking-[-0.02em] text-white">
              {filterMode === 'favorites' ? 'Избранное' : '31 декабря 2026'}
            </h2>
            <p className="text-[12.5px] text-white/45">Медиатека Игоря</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2" data-testid="gallery-grid">
          {visibleItems.map((item) => (
            <motion.div
              key={item.id}
              data-testid={`gallery-card-${item.id}`}
              whileTap={{ scale: 0.97 }}
              onClick={() => handleOpenPhoto(item)}
              className="relative aspect-[3/4] rounded-[14px] overflow-hidden cursor-pointer group bg-[#1c1c1e]"
            >
              {item.isEasterEgg ? (
                /* Clean atmospheric mini doorway tile — zero neon borders */
                <div
                  className="w-full h-full flex flex-col items-center justify-end p-4 text-center relative"
                  style={{
                    background:
                      'radial-gradient(ellipse 85% 45% at 50% 92%, rgba(245, 178, 82, 0.35) 0%, rgba(28, 22, 18, 0.95) 55%, #111114 100%)',
                  }}
                >
                  {/* Minimalist dark door silhouette with warm crack */}
                  <div className="relative w-[56%] h-[58%] mb-auto mt-3 rounded-t-[10px] bg-gradient-to-b from-[#23201e] to-[#121111] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] flex items-center justify-end pr-2.5">
                    <span className="w-2.5 h-[3px] rounded-full bg-[#dfbe7e]/85" />
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 inset-x-1 h-[2.5px] rounded-full bg-[#ffe4a8] shadow-[0_0_12px_rgba(255,210,120,0.9)]"
                    />
                  </div>
                  <span className="text-[13px] font-semibold tracking-[0.12em] text-[#f0d192]">
                    КТО ТАМ?
                  </span>
                  <span className="text-[11px] text-white/45 mt-0.5">
                    Архив 2026
                  </span>
                </div>
              ) : (
                <>
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent pointer-events-none" />

                  <button
                    type="button"
                    data-testid={`gallery-fav-btn-${item.id}`}
                    onClick={(e) => toggleFavorite(item.id, e)}
                    aria-label={
                      isFavorited[item.id] ? 'Убрать из избранного' : 'Добавить в избранное'
                    }
                    className="absolute top-2 right-2 p-1.5 rounded-full bg-black/35 backdrop-blur-md text-white active:scale-90 transition-transform cursor-pointer"
                  >
                    <Heart
                      className={`w-3.5 h-3.5 ${
                        isFavorited[item.id] ? 'text-[#ff453a] fill-[#ff453a]' : 'text-white/80'
                      }`}
                    />
                  </button>

                  <div className="absolute bottom-2.5 left-2.5 right-2.5">
                    <p className="text-[12px] font-semibold text-white truncate drop-shadow-sm">
                      {item.title}
                    </p>
                  </div>
                </>
              )}
            </motion.div>
          ))}
        </div>

        {visibleItems.length === 0 && (
          <div className="py-12 text-center space-y-2">
            <Heart className="w-8 h-8 text-white/20 mx-auto" />
            <p className="text-[13px] text-white/45">В избранном пока нет фото</p>
            <button
              type="button"
              onClick={() => setFilterMode('all')}
              className="text-[14px] font-medium text-[#0a84ff] cursor-pointer"
            >
              Показать все фото
            </button>
          </div>
        )}
      </div>

      <AnimatePresence>
        {selectedItem && (
          <PhotoViewerModal
            item={selectedItem}
            photos={viewerPhotos}
            currentIndex={selectedPhotoIndex}
            isFavorited={Boolean(isFavorited[selectedItem.id])}
            showInfo={showInfo}
            knockCount={knockCount}
            onClose={closeViewer}
            onSelectIndex={(nextIndex) => {
              const target = viewerPhotos[nextIndex];
              if (target) setSelectedItemId(target.id);
            }}
            onToggleFavorite={(e) => toggleFavorite(selectedItem.id, e)}
            onToggleInfo={() => {
              vibrate(15);
              setShowInfo((prev) => !prev);
            }}
            onDoorKnock={handleDoorKnock}
            onResetDoor={handleResetDoor}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default GalleryApp;
