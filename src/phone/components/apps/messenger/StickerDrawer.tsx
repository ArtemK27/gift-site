import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { STICKERS } from './messengerStory';
import { playTapSound, vibrate } from '../../../utils/haptics';

interface StickerDrawerProps {
  isOpen: boolean;
  reducedMotion: boolean;
  onSelectSticker: (image: string, caption: string) => void;
}

export const StickerDrawer: React.FC<StickerDrawerProps> = ({
  isOpen,
  reducedMotion,
  onSelectSticker,
}) => {
  return (
    <AnimatePresence initial={false}>
      {isOpen && (
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, height: 0, y: 8 }}
          animate={{ opacity: 1, height: 'auto', y: 0 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, height: 0, y: 8 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="overflow-hidden"
        >
          <div className="grid grid-cols-3 gap-2 pb-2.5 pt-0.5" aria-label="Выбор стикера">
            {STICKERS.map((sticker) => (
              <motion.button
                type="button"
                key={sticker.id}
                whileHover={reducedMotion ? undefined : { scale: 1.03 }}
                whileTap={reducedMotion ? undefined : { scale: 0.93 }}
                onClick={() => {
                  vibrate(20);
                  playTapSound(580, 0.04);
                  onSelectSticker(sticker.image, sticker.caption);
                }}
                className="min-w-0 p-1.5 rounded-xl bg-white/[0.07] hover:bg-white/15 border border-white/10 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400"
              >
                <img
                  src={sticker.image}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="w-12 h-12 rounded-lg object-cover mx-auto"
                />
                <span className="block text-[10px] text-zinc-200 font-medium truncate mt-0.5">
                  {sticker.name}
                </span>
              </motion.button>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
