import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Heart, X, Layers, Sparkles, Lock, ImagePlus } from 'lucide-react';
import { GalleryItem } from '../../../types';
import { vibrate, playTapSound, playUnlockSound } from '../../../utils/haptics';
import { GALLERY_ITEMS } from './galleryData';
import { PhotoViewerModal } from './PhotoViewerModal';

interface GalleryAppProps {
  onBack: () => void;
}

export const GalleryApp: React.FC<GalleryAppProps> = ({ onBack }) => {
  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null);
  const [showInfo, setShowInfo] = useState(false);
  const [isFavorited, setIsFavorited] = useState<Record<string, boolean>>({
    'g-1': true,
    'g-2': true,
  });
  const [knockCount, setKnockCount] = useState(0);
  const [activeTab, setActiveTab] = useState<'all' | 'days' | 'months'>('all');
  const [bottomTab, setBottomTab] = useState<'library' | 'foryou' | 'favorites'>('library');

  const visibleItems =
    bottomTab === 'favorites'
      ? GALLERY_ITEMS.filter((item) => Boolean(isFavorited[item.id]))
      : GALLERY_ITEMS;

  const handleOpenPhoto = (item: GalleryItem) => {
    vibrate(20);
    playTapSound(520, 0.04);
    setSelectedItem(item);
  };

  const closeViewer = () => {
    vibrate(15);
    setSelectedItem(null);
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
    vibrate([35, 45, 35]);
    playTapSound(240, 0.06);
    setKnockCount((prev) => {
      const next = prev + 1;
      if (next === 3) playUnlockSound();
      return next;
    });
  };

  return (
    <div className="relative w-full h-full flex flex-col bg-[#000000] text-white select-none z-30 overflow-hidden font-sans">
      <div className="flex items-center justify-between px-4 pt-3 pb-2 bg-black/80 backdrop-blur-xl border-b border-white/10 z-20">
        <button
          type="button"
          onClick={() => {
            vibrate(15);
            playTapSound(400, 0.04);
            onBack();
          }}
          aria-label="Закрыть галерею"
          className="flex items-center gap-0.5 text-[#007aff] text-base font-normal active:opacity-60"
        >
          <ChevronLeft className="w-6 h-6 -ml-1 stroke-[2.2]" />
          <span>Альбомы</span>
        </button>

        <span className="text-sm font-bold tracking-tight">Новогодний Альбом 2027</span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              vibrate(10);
              playTapSound(500, 0.03);
            }}
            className="text-[#007aff] text-sm font-medium active:opacity-60"
          >
            Выбрать
          </button>
          <button
            type="button"
            onClick={() => {
              vibrate(15);
              playTapSound(400, 0.04);
              onBack();
            }}
            aria-label="Закрыть фото"
            className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 active:scale-90 flex items-center justify-center text-white/80 transition-all ml-1"
            title="Закрыть приложение"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex justify-center py-2 px-4 bg-black/60 border-b border-white/5">
        <div className="flex items-center p-0.5 rounded-[12px] bg-[#1c1c1e] text-[11px] font-semibold text-white/60">
          {(['all', 'days', 'months'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                vibrate(10);
                setActiveTab(tab);
              }}
              className={`px-3 py-1 rounded-[10px] transition-all ${
                activeTab === tab ? 'bg-[#2c2c2e] text-white shadow-sm' : 'hover:text-white/80'
              }`}
            >
              {tab === 'all' ? 'Все фото' : tab === 'days' ? 'Дни' : 'Месяцы'}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4 overscroll-contain touch-pan-y">
        <div>
          <div className="flex items-baseline justify-between mb-1">
            <h2 className="text-lg font-bold tracking-tight text-white">31 декабря 2026</h2>
            <span className="text-[11px] text-white/40 font-mono">Новогодняя Ночь</span>
          </div>
          <p className="text-xs text-white/50 mb-3">
            Архив Игоря • VIP 2027
          </p>

          <div className="grid grid-cols-2 gap-3">
            {visibleItems.map((item) => (
              <motion.div
                key={item.id}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleOpenPhoto(item)}
                className={`relative aspect-[3/4] rounded-[20px] overflow-hidden shadow-lg cursor-pointer group ${
                  item.isPlaceholder
                    ? 'bg-gradient-to-br from-[#161925] via-[#10121a] to-[#0a0b10] border border-dashed border-white/20 hover:border-sky-400/45'
                    : 'bg-[#1c1c1e] border border-white/10'
                }`}
              >
                {item.isEasterEgg ? (
                  <div className="w-full h-full bg-gradient-to-br from-zinc-900 via-black to-zinc-950 flex flex-col items-center justify-center p-4 text-center relative">
                    <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-2 shadow-[0_0_20px_rgba(245,158,11,0.25)]">
                      <Lock className="w-6 h-6 animate-pulse" />
                    </div>
                    <span className="text-xs font-bold text-amber-300 font-mono">КТО ТАМ?</span>
                    <span className="text-[9px] text-white/40 mt-1 uppercase tracking-wider">
                      Скрытый архив
                    </span>
                  </div>
                ) : item.isPlaceholder ? (
                  <div className="w-full h-full flex flex-col justify-between p-3 text-left relative">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded-full bg-white/[0.07] text-[9px] font-mono text-sky-300/90 border border-white/10">
                        {item.tag}
                      </span>
                      <span className="w-7 h-7 rounded-full bg-white/[0.06] border border-white/10 flex items-center justify-center text-zinc-400 group-hover:text-sky-300 transition-colors">
                        <ImagePlus className="w-3.5 h-3.5" />
                      </span>
                    </div>

                    <div className="my-auto py-2">
                      <p className="text-[11px] font-semibold text-white/90 mb-1.5 leading-tight">
                        {item.title}
                      </p>
                      <p className="text-[10.5px] leading-snug text-zinc-400 line-clamp-5">
                        «{item.placeholderHint}»
                      </p>
                    </div>

                    <div className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider">
                      Нажми, чтобы посмотреть
                    </div>
                  </div>
                ) : (
                  <>
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20 pointer-events-none" />
                    <button
                      type="button"
                      onClick={(e) => toggleFavorite(item.id, e)}
                      aria-label="Добавить в избранное"
                      className="absolute top-2 right-2 p-1.5 rounded-full bg-black/40 backdrop-blur-md text-white hover:scale-110 active:scale-95 transition-transform"
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${
                          isFavorited[item.id] ? 'text-rose-500 fill-rose-500' : 'text-white/70'
                        }`}
                      />
                    </button>
                    <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/50 backdrop-blur-md text-[9px] font-mono text-white/80 border border-white/10">
                      {item.tag}
                    </div>
                    <div className="absolute bottom-2.5 left-2.5 right-2.5">
                      <p className="text-[11px] font-bold text-white truncate">{item.title}</p>
                      <p className="text-[9px] text-white/60 truncate">{item.subtitle}</p>
                    </div>
                  </>
                )}
              </motion.div>
            ))}
          </div>

          {visibleItems.length === 0 && (
            <p className="py-10 text-center text-xs text-white/50">В избранном пока нет фото</p>
          )}
        </div>
      </div>

      <div className="px-6 pt-2 pb-6 bg-black/85 backdrop-blur-2xl border-t border-white/10 flex items-center justify-around text-xs text-white/50 z-20">
        {(
          [
            { id: 'library', label: 'Медиатека', icon: Layers },
            { id: 'foryou', label: 'Для вас', icon: Sparkles },
            { id: 'favorites', label: 'Избранное', icon: Heart },
          ] as const
        ).map((tab) => {
          const IconComp = tab.icon;
          const active = bottomTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                vibrate(10);
                setBottomTab(tab.id);
              }}
              className={`flex flex-col items-center cursor-pointer transition-colors ${
                active ? 'text-[#007aff]' : 'hover:text-white/80'
              }`}
            >
              <IconComp className="w-5 h-5 stroke-[2.2]" />
              <span className="text-[10px] font-medium mt-0.5">{tab.label}</span>
            </button>
          );
        })}
      </div>

      <AnimatePresence>
        {selectedItem && (
          <PhotoViewerModal
            item={selectedItem}
            isFavorited={Boolean(isFavorited[selectedItem.id])}
            showInfo={showInfo}
            knockCount={knockCount}
            onClose={closeViewer}
            onToggleFavorite={(e) => toggleFavorite(selectedItem.id, e)}
            onToggleInfo={() => {
              vibrate(15);
              setShowInfo((prev) => !prev);
            }}
            onDoorKnock={handleDoorKnock}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default GalleryApp;
