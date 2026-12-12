import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Heart, Share, Info, SlidersHorizontal, DoorOpen, X, ImagePlus } from 'lucide-react';
import { GalleryItem } from '../../../types';
import { vibrate, playTapSound } from '../../../utils/haptics';

interface PhotoViewerModalProps {
  item: GalleryItem;
  isFavorited: boolean;
  showInfo: boolean;
  knockCount: number;
  onClose: () => void;
  onToggleFavorite: (e: React.MouseEvent) => void;
  onToggleInfo: () => void;
  onDoorKnock: () => void;
}

export const PhotoViewerModal: React.FC<PhotoViewerModalProps> = ({
  item,
  isFavorited,
  showInfo,
  knockCount,
  onClose,
  onToggleFavorite,
  onToggleInfo,
  onDoorKnock,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
      className="absolute inset-0 z-50 bg-[#000000] flex flex-col justify-between select-none"
    >
      <div className="flex items-center justify-between px-4 pt-3 pb-2 bg-black/80 backdrop-blur-xl border-b border-white/10 z-20">
        <button
          type="button"
          onClick={onClose}
          className="flex items-center gap-1 text-[#007aff] text-sm active:opacity-60"
        >
          <ChevronLeft className="w-6 h-6 -ml-1 stroke-[2.2]" />
          <span>Фото</span>
        </button>

        <div className="text-center min-w-0 px-2">
          <div className="text-xs font-bold text-white truncate">{item.title}</div>
          <div className="text-[10px] text-white/50 font-mono truncate">{item.date}</div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Закрыть просмотр"
          className="p-1.5 rounded-full bg-white/10 text-white active:scale-95"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 flex items-center justify-center p-4 relative overflow-hidden">
        {item.isEasterEgg ? (
          <div className="flex flex-col items-center text-center max-w-[320px]">
            <motion.div
              whileTap={{ scale: 0.94 }}
              onClick={onDoorKnock}
              className="w-36 h-56 rounded-t-[28px] border-4 border-amber-500 bg-gradient-to-b from-zinc-900 to-black shadow-[0_0_40px_rgba(245,158,11,0.35)] flex flex-col items-center justify-center cursor-pointer transition-all mb-4 relative"
            >
              <DoorOpen className="w-10 h-10 text-amber-400 mb-2" />
              <span className="text-sm font-black font-mono text-amber-300">КТО ТАМ?</span>
              <span className="text-[10px] text-white/50 mt-2 font-mono">
                Стуков: {knockCount} / 3
              </span>
            </motion.div>

            <h3 className="text-lg font-bold text-white mb-1">Скрытый новогодний архив</h3>
            <p className="text-xs text-white/70 leading-relaxed mb-4">
              {knockCount === 0 &&
                'Постучите в дверь 3 раза, чтобы проверить, кто за ней прячется...'}
              {knockCount === 1 &&
                '— Тук-тук! Послышался шорох пакетов и голос Игоря: «ДЕВОЧКИ, ЭТО КУРЬЕР ИЗ ПАРИЖА?!»'}
              {knockCount === 2 &&
                '— Тук-тук-тук! Kai Angel: «открывай уже, это она пришла за подарком 🦇»'}
              {knockCount >= 3 && (
                <span className="text-amber-300 font-bold animate-pulse">
                  ✨ «ДВЕРЬ ОТКРЫТА! Все персонажи поздравляют тебя с 2027 годом! Скорее открывай
                  VIP Сейф!»
                </span>
              )}
            </p>

            <button
              type="button"
              onClick={onDoorKnock}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-rose-600 text-white text-xs font-bold shadow-lg active:scale-95 transition-transform"
            >
              {knockCount < 3 ? '🚪 Постучать в дверь' : '🎉 Дверь открыта!'}
            </button>
          </div>
        ) : item.isPlaceholder ? (
          <div className="w-full max-w-[340px] rounded-[24px] border-2 border-dashed border-white/20 bg-gradient-to-br from-[#171b27] via-[#10131c] to-[#0a0c12] p-6 flex flex-col items-center text-center shadow-2xl">
            <div className="w-14 h-14 rounded-2xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-300 mb-4 shadow-[0_0_24px_rgba(56,189,248,0.2)]">
              <ImagePlus className="w-7 h-7" />
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-[10px] font-mono text-sky-300 uppercase tracking-wider mb-3">
              {item.tag} • {item.title}
            </span>
            <p className="text-sm font-medium text-white/95 leading-relaxed mb-5">
              «{item.placeholderHint}»
            </p>
            <div className="w-full rounded-xl bg-black/45 border border-white/10 p-3 text-left text-[11px] text-zinc-400 leading-relaxed">
              <span className="text-zinc-200 font-semibold block mb-1">Как добавить фото:</span>
              Сохрани картинку в <code className="text-sky-300">public/assets/</code> и замени этот
              слот в <code className="text-sky-300">galleryData.ts</code> (убрав{' '}
              <code className="text-amber-300">isPlaceholder</code>).
            </div>
          </div>
        ) : (
          <div className="relative w-full max-w-[370px] aspect-[9/16] max-h-[70vh] rounded-[24px] overflow-hidden border border-white/20 shadow-2xl">
            <img
              src={item.image}
              alt={item.title}
              decoding="async"
              className="w-full h-full object-cover"
            />
          </div>
        )}
      </div>

      <AnimatePresence>
        {showInfo && !item.isEasterEgg && !item.isPlaceholder && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            className="px-6 py-3 bg-[#1c1c1e] border-t border-white/10 text-xs text-white/80 space-y-1"
          >
            <div className="font-bold text-white flex items-center justify-between">
              <span>Apple iPhone 16 Pro</span>
              <span className="text-white/40 font-mono">48 МП • ISO 100</span>
            </div>
            <div className="text-[11px] text-white/50 font-mono">
              Основная камера 24 мм ƒ/1.78 • 8064 × 6048 • HEIF
            </div>
            <div className="text-[11px] text-cyan-300 font-medium">
              Локация: Новогодняя ночь 2027 • Взлом системы
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="px-6 pt-3 pb-6 bg-black/80 backdrop-blur-xl border-t border-white/10 flex items-center justify-between text-[#007aff] z-20">
        <button
          type="button"
          onClick={() => {
            vibrate(15);
            playTapSound();
          }}
          className="p-1 active:opacity-60"
          title="Поделиться"
        >
          <Share className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={onToggleFavorite}
          className="p-1 active:scale-125 transition-transform"
          title="Избранное"
        >
          <Heart
            className={`w-6 h-6 ${isFavorited ? 'text-rose-500 fill-rose-500' : 'text-[#007aff]'}`}
          />
        </button>

        <button
          type="button"
          onClick={onToggleInfo}
          className={`p-1 active:opacity-60 transition-colors ${
            showInfo ? 'text-white' : 'text-[#007aff]'
          }`}
          title="Информация"
        >
          <Info className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => {
            vibrate(15);
            playTapSound();
          }}
          className="p-1 active:opacity-60"
          title="Настройки"
        >
          <SlidersHorizontal className="w-5 h-5" />
        </button>
      </div>
    </motion.div>
  );
};
