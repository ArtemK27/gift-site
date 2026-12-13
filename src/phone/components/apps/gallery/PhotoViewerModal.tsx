import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, PanInfo, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Heart, Info, ZoomIn, ZoomOut } from 'lucide-react';
import { GalleryItem } from '../../../types';
import { vibrate, playTapSound } from '../../../utils/haptics';
import { WhoIsThereDoorView } from './WhoIsThereDoorView';

interface PhotoViewerModalProps {
  /** Selected item when viewing the Easter Egg or a single item */
  item: GalleryItem;
  /** Swipeable list of real photos (length 6 in All Photos view) */
  photos: GalleryItem[];
  /** Current index inside `photos`, or -1 when viewing the Easter Egg */
  currentIndex: number;
  isFavorited: boolean;
  showInfo: boolean;
  knockCount: number;
  onClose: () => void;
  onSelectIndex: (nextIndex: number) => void;
  onToggleFavorite: (e: React.MouseEvent) => void;
  onToggleInfo: () => void;
  onDoorKnock: () => void;
  onResetDoor: () => void;
}

export const PhotoViewerModal: React.FC<PhotoViewerModalProps> = ({
  item,
  photos,
  currentIndex,
  isFavorited,
  showInfo,
  knockCount,
  onClose,
  onSelectIndex,
  onToggleFavorite,
  onToggleInfo,
  onDoorKnock,
  onResetDoor,
}) => {
  const reducedMotion = !!useReducedMotion();
  const [isZoomed, setIsZoomed] = useState(false);
  const [slideDir, setSlideDir] = useState<1 | -1>(1);
  const lastTapTimeRef = useRef(0);

  const isSwipeablePhoto =
    !item.isEasterEgg && !item.isPlaceholder && currentIndex >= 0 && photos.length > 0;
  const canGoPrev = isSwipeablePhoto && currentIndex > 0;
  const canGoNext = isSwipeablePhoto && currentIndex < photos.length - 1;

  // Reset zoom whenever photo changes
  useEffect(() => {
    setIsZoomed(false);
  }, [item.id]);

  const goPrev = useCallback(() => {
    if (!canGoPrev) return;
    vibrate(12);
    playTapSound(440, 0.03);
    setSlideDir(-1);
    onSelectIndex(currentIndex - 1);
  }, [canGoPrev, currentIndex, onSelectIndex]);

  const goNext = useCallback(() => {
    if (!canGoNext) return;
    vibrate(12);
    playTapSound(520, 0.03);
    setSlideDir(1);
    onSelectIndex(currentIndex + 1);
  }, [canGoNext, currentIndex, onSelectIndex]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, goPrev, goNext]);

  const handlePhotoTap = () => {
    const now = Date.now();
    if (now - lastTapTimeRef.current < 300) {
      lastTapTimeRef.current = 0;
      vibrate(15);
      playTapSound(isZoomed ? 420 : 620, 0.04);
      setIsZoomed((prev) => !prev);
      return;
    }
    lastTapTimeRef.current = now;
  };

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (isZoomed || !isSwipeablePhoto) return;
    if ((info.offset.x < -50 || info.velocity.x < -320) && canGoNext) {
      goNext();
    } else if ((info.offset.x > 50 || info.velocity.x > 320) && canGoPrev) {
      goPrev();
    }
  };

  // Fullscreen atmospheric presentation for the "КТО ТАМ?" door / Memories experience
  if (item.isEasterEgg) {
    return (
      <motion.div
        data-testid="photo-viewer-modal"
        initial={reducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="absolute inset-0 z-50 bg-[#070709] select-none overflow-hidden"
      >
        {/* Minimal floating translucent back button — zero box chrome */}
        <div className="absolute top-3 left-3.5 right-3.5 z-40 flex items-center justify-between pointer-events-none">
          <button
            type="button"
            data-testid="photo-viewer-back"
            onClick={onClose}
            className="pointer-events-auto inline-flex items-center gap-0.5 px-2.5 py-1.5 rounded-full bg-black/45 backdrop-blur-xl text-white/90 text-[14px] font-medium active:opacity-60 transition-opacity cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4 -ml-0.5 stroke-[2.4]" />
            <span>Фото</span>
          </button>
        </div>

        <WhoIsThereDoorView
          knockCount={knockCount}
          onKnock={onDoorKnock}
          onReset={onResetDoor}
        />
      </motion.div>
    );
  }

  return (
    <motion.div
      data-testid="photo-viewer-modal"
      initial={reducedMotion ? false : { opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.18, ease: 'easeOut' }}
      className="absolute inset-0 z-50 bg-[#000000] flex flex-col justify-between select-none overflow-hidden"
    >
      {/* Clean iOS Photos Navigation Header */}
      <div className="shrink-0 flex items-center justify-between px-4 h-[48px] bg-black/85 backdrop-blur-xl border-b border-white/[0.08] z-20 gap-2">
        <button
          type="button"
          data-testid="photo-viewer-back"
          onClick={onClose}
          className="flex items-center gap-0.5 text-[#0a84ff] text-[15px] font-normal active:opacity-55 shrink-0 -ml-1.5 cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5 stroke-[2.3]" />
          <span>Фото</span>
        </button>

        <div className="text-center min-w-0 flex-1 px-1">
          <div className="text-[13px] font-semibold text-white truncate">{item.title}</div>
          <div className="text-[11px] text-white/45 truncate">{item.date}</div>
        </div>

        <span
          data-testid="photo-viewer-counter"
          className="text-[12.5px] text-white/45 shrink-0 tabular-nums w-[44px] text-right"
        >
          {currentIndex + 1} / {photos.length}
        </span>
      </div>

      {/* Edge-to-Edge Full-Bleed Photo Stage (no card border/frame) */}
      <div className="flex-1 min-h-0 flex items-center justify-center relative overflow-hidden bg-black">
        {canGoPrev && !isZoomed && (
          <button
            type="button"
            data-testid="photo-prev-btn"
            aria-label="Предыдущее фото"
            onClick={goPrev}
            className="absolute left-2 z-30 w-9 h-9 rounded-full bg-black/45 hover:bg-black/65 backdrop-blur-md flex items-center justify-center text-white/85 active:scale-90 transition-all cursor-pointer"
          >
            <ChevronLeft size={20} />
          </button>
        )}

        {canGoNext && !isZoomed && (
          <button
            type="button"
            data-testid="photo-next-btn"
            aria-label="Следующее фото"
            onClick={goNext}
            className="absolute right-2 z-30 w-9 h-9 rounded-full bg-black/45 hover:bg-black/65 backdrop-blur-md flex items-center justify-center text-white/85 active:scale-90 transition-all cursor-pointer"
          >
            <ChevronRight size={20} />
          </button>
        )}

        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={item.id}
            data-testid="photo-viewer-stage"
            data-zoomed={isZoomed ? 'true' : 'false'}
            drag={isZoomed ? true : 'x'}
            dragConstraints={
              isZoomed
                ? { left: -120, right: 120, top: -140, bottom: 140 }
                : { left: 0, right: 0 }
            }
            dragElastic={isZoomed ? 0.15 : 0.38}
            onDragEnd={handleDragEnd}
            onClick={handlePhotoTap}
            initial={
              reducedMotion ? false : { opacity: 0, x: slideDir * 60, scale: 0.98 }
            }
            animate={{
              opacity: 1,
              x: 0,
              y: 0,
              scale: isZoomed ? 2.15 : 1,
            }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, x: slideDir * -50, scale: 0.98, transition: { duration: 0.14 } }
            }
            transition={
              reducedMotion
                ? { duration: 0.1 }
                : { type: 'spring', stiffness: 400, damping: 34, mass: 0.7 }
            }
            className={`relative w-full h-full flex items-center justify-center ${
              isZoomed ? 'cursor-grab active:cursor-grabbing z-20' : 'cursor-zoom-in'
            }`}
          >
            <img
              src={item.image}
              alt={item.title}
              draggable={false}
              decoding="async"
              className="w-full h-full object-contain pointer-events-none"
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Expandable iOS EXIF Sheet */}
      <AnimatePresence>
        {showInfo && !item.isPlaceholder && (
          <motion.div
            initial={{ y: 32, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 32, opacity: 0 }}
            className="shrink-0 px-5 py-3 bg-[#1c1c1e] border-t border-white/[0.08] text-xs text-white/80 space-y-1 z-20"
          >
            <div className="font-semibold text-white flex items-center justify-between gap-2">
              <span>Apple iPhone 16 Pro</span>
              <span className="text-white/45 tabular-nums text-[11px]">48 МП · ISO 100</span>
            </div>
            <div className="text-[12.5px] text-white/65 leading-snug">{item.subtitle}</div>
            <div className="text-[11px] text-white/40 tabular-nums">
              24 мм · ƒ/1.78 · Новогодняя ночь 2027
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Native iOS Photos Bottom Toolbar */}
      <div className="shrink-0 px-8 pt-2.5 pb-6 bg-black/85 backdrop-blur-xl border-t border-white/[0.08] flex items-center justify-between text-[#0a84ff] z-20">
        <button
          type="button"
          data-testid="photo-zoom-btn"
          onClick={() => {
            vibrate(15);
            playTapSound(isZoomed ? 420 : 620, 0.04);
            setIsZoomed((prev) => !prev);
          }}
          aria-label={isZoomed ? 'Сбросить масштаб' : 'Приблизить фото'}
          className={`p-1.5 rounded-full active:scale-90 transition-all cursor-pointer ${
            isZoomed ? 'bg-white/15 text-white' : 'text-[#0a84ff]'
          }`}
        >
          {isZoomed ? <ZoomOut className="w-5 h-5" /> : <ZoomIn className="w-5 h-5" />}
        </button>

        <button
          type="button"
          data-testid="photo-favorite-btn"
          onClick={onToggleFavorite}
          aria-label={isFavorited ? 'Убрать из избранного' : 'Добавить в избранное'}
          className="p-1.5 active:scale-125 transition-transform cursor-pointer"
        >
          <Heart
            className={`w-6 h-6 ${isFavorited ? 'text-[#ff453a] fill-[#ff453a]' : 'text-[#0a84ff]'}`}
          />
        </button>

        <button
          type="button"
          data-testid="photo-info-btn"
          onClick={onToggleInfo}
          aria-label="Информация о фото"
          className={`p-1.5 rounded-full active:opacity-60 transition-colors cursor-pointer ${
            showInfo ? 'bg-white/15 text-white' : 'text-[#0a84ff]'
          }`}
        >
          <Info className="w-5 h-5" />
        </button>
      </div>
    </motion.div>
  );
};
