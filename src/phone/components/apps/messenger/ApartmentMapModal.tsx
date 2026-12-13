import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Compass, Navigation, X, ZoomIn, ZoomOut } from 'lucide-react';
import { ApartmentFloorplanSvg } from './ApartmentFloorplanSvg';
import { playTapSound, playUnlockSound, vibrate } from '../../../utils/haptics';

interface ApartmentMapModalProps {
  reducedMotion: boolean;
  onClose: () => void;
}

export const ApartmentMapModal: React.FC<ApartmentMapModalProps> = ({
  reducedMotion,
  onClose,
}) => {
  const [zoomed, setZoomed] = useState(false);
  const [focusTarget, setFocusTarget] = useState<'all' | 'user' | 'wardrobe'>('all');

  const getMapTransform = () => {
    if (!zoomed && focusTarget === 'all') {
      return { scale: 1, x: 0, y: 0 };
    }
    if (focusTarget === 'user') {
      return { scale: 1.5, x: 88, y: 2 };
    }
    if (focusTarget === 'wardrobe') {
      return { scale: 1.48, x: -96, y: 4 };
    }
    return { scale: 1.35, x: 0, y: 0 };
  };

  const mapTransform = getMapTransform();

  return (
    <motion.div
      data-testid="apartment-map-modal"
      initial={reducedMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18, ease: 'easeOut' }}
      onClick={(e) => e.stopPropagation()}
      className="absolute inset-0 z-50 bg-[#141517] text-white flex flex-col overflow-hidden select-none font-sans"
    >
      {/* Fullscreen Dark Apple Find My Map Canvas */}
      <div className="relative flex-1 min-h-0 flex items-center justify-center overflow-hidden bg-[#141517]">
        <motion.div
          animate={mapTransform}
          transition={
            reducedMotion
              ? { duration: 0 }
              : { type: 'spring', stiffness: 260, damping: 28 }
          }
          onClick={() => {
            vibrate(12);
            playTapSound(520, 0.03);
            setZoomed((prev) => !prev);
            setFocusTarget('all');
          }}
          className="w-full h-full flex items-center justify-center px-1 cursor-pointer"
        >
          <ApartmentFloorplanSvg
            compact={false}
            focusTarget={focusTarget}
            className="w-full h-auto max-h-full"
          />
        </motion.div>

        {/* Top-left floating Close button (Apple Maps dark glass) */}
        <button
          type="button"
          data-testid="apartment-map-close"
          aria-label="Закрыть карту квартиры"
          onClick={(e) => {
            e.stopPropagation();
            vibrate(15);
            playTapSound(420, 0.04);
            onClose();
          }}
          className="absolute top-3.5 left-3.5 z-20 w-9 h-9 rounded-full bg-[#2c2c2e]/85 hover:bg-[#3a3a3c] active:scale-90 backdrop-blur-xl flex items-center justify-center text-white/90 shadow-lg transition-all cursor-pointer"
        >
          <X size={18} strokeWidth={2.2} />
        </button>

        {/* Top-right Apple Maps stacked glass control pill */}
        <div className="absolute top-3.5 right-3.5 z-20 rounded-[12px] bg-[#2c2c2e]/85 backdrop-blur-xl overflow-hidden divide-y divide-white/[0.1] shadow-lg">
          <button
            type="button"
            aria-label={zoomed ? 'Уменьшить карту' : 'Увеличить карту'}
            onClick={() => {
              vibrate(12);
              playTapSound(540, 0.03);
              setZoomed((z) => !z);
              setFocusTarget('all');
            }}
            className="w-9 h-9 flex items-center justify-center text-white/85 active:bg-white/10 transition-colors cursor-pointer"
          >
            {zoomed || focusTarget !== 'all' ? <ZoomOut size={16} /> : <ZoomIn size={16} />}
          </button>

          <button
            type="button"
            aria-label="Сбросить вид карты"
            onClick={() => {
              vibrate(12);
              playTapSound(480, 0.03);
              setZoomed(false);
              setFocusTarget('all');
            }}
            className="w-9 h-9 flex items-center justify-center text-[#0a84ff] active:bg-white/10 transition-colors cursor-pointer"
          >
            <Compass size={16} />
          </button>
        </div>
      </div>

      {/* Authentic Apple Find My Bottom Sheet */}
      <motion.div
        initial={reducedMotion ? false : { y: 40 }}
        animate={{ y: 0 }}
        exit={reducedMotion ? { opacity: 0 } : { y: 40 }}
        transition={{ type: 'spring', stiffness: 360, damping: 34 }}
        className="relative z-20 shrink-0 rounded-t-[20px] bg-[#1c1c1e]/95 backdrop-blur-2xl px-4 pt-2.5 pb-7 shadow-[0_-10px_40px_rgba(0,0,0,0.5)]"
      >
        {/* Native iOS Sheet Grabber */}
        <div
          aria-hidden="true"
          className="w-9 h-1 rounded-full bg-white/20 mx-auto mb-3"
        />

        {/* Destination Title Row */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-[17px] font-semibold tracking-[-0.015em] text-white leading-snug">
              Шкаф в комнате напротив
            </h2>
            <p className="text-[13px] text-white/50 mt-0.5 tabular-nums">
              Диван → Коридор → Шкаф · ~6 м · 10 сек
            </p>
          </div>
          <span className="w-8 h-8 rounded-full bg-[#0a84ff]/15 text-[#0a84ff] flex items-center justify-center shrink-0 mt-0.5">
            <Navigation size={15} />
          </span>
        </div>

        {/* Clean iOS Segmented Focus Control */}
        <div className="grid grid-cols-3 gap-1 p-0.5 mt-3.5 rounded-[10px] bg-[#2c2c2e] text-[12.5px] font-medium">
          <button
            type="button"
            onClick={() => {
              vibrate(10);
              playTapSound(480, 0.03);
              setFocusTarget('all');
              setZoomed(false);
            }}
            className={`py-1.5 rounded-[8px] transition-colors cursor-pointer ${
              focusTarget === 'all'
                ? 'bg-[#48484a] text-white'
                : 'text-white/60 hover:text-white/85'
            }`}
          >
            Вся карта
          </button>

          <button
            type="button"
            onClick={() => {
              vibrate(10);
              playTapSound(520, 0.03);
              setFocusTarget('user');
              setZoomed(false);
            }}
            className={`py-1.5 rounded-[8px] transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
              focusTarget === 'user'
                ? 'bg-[#48484a] text-white'
                : 'text-white/60 hover:text-white/85'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-[#0a84ff]" />
            <span>Вы здесь</span>
          </button>

          <button
            type="button"
            onClick={() => {
              vibrate(12);
              playTapSound(580, 0.03);
              setFocusTarget('wardrobe');
              setZoomed(false);
            }}
            className={`py-1.5 rounded-[8px] transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
              focusTarget === 'wardrobe'
                ? 'bg-[#48484a] text-white'
                : 'text-white/60 hover:text-white/85'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-[#ff9f0a]" />
            <span>Шкаф</span>
          </button>
        </div>

        {/* Igor's short note */}
        <p className="text-[13px] text-white/65 leading-snug mt-3">
          Игорь: «Иди по маршруту через коридор, открывай шкаф в правом углу комнаты напротив и забирай сюрприз. Только не трогай Birkin!»
        </p>

        {/* Native iOS Primary Action Button */}
        <motion.button
          type="button"
          whileTap={reducedMotion ? undefined : { scale: 0.98 }}
          onClick={() => {
            vibrate(18);
            playUnlockSound();
            onClose();
          }}
          className="mt-3.5 w-full h-[46px] rounded-[13px] bg-[#0a84ff] active:bg-[#0071e3] text-white text-[15px] font-semibold transition-colors cursor-pointer"
        >
          Маршрут понятен
        </motion.button>
      </motion.div>
    </motion.div>
  );
};
