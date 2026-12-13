import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Copy, Check, X } from 'lucide-react';
import { vibrate, playTapSound } from '../../../utils/haptics';
import { GiftChoice, GoldAppleMark, OzonMark } from './GiftSelectionCards';

interface GiftVictoryModalProps {
  selectedGift: GiftChoice;
  onClose: () => void;
}

export const GiftVictoryModal: React.FC<GiftVictoryModalProps> = ({ selectedGift, onClose }) => {
  const [isCopied, setIsCopied] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const isGoldApple = selectedGift === 'goldapple';
  const code = isGoldApple ? 'NY2027-GOLD-APPLE' : 'NY2027-OZON-VIP';

  const copyCode = () => {
    vibrate(25);
    playTapSound(820, 0.05);
    navigator.clipboard?.writeText(code).catch(() => {});
    setIsCopied(true);
    if (copyTimerRef.current !== null) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setIsCopied(false), 2600);
  };

  return (
    <motion.div
      data-testid="gift-victory-modal"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
      className="absolute inset-0 z-50 bg-black/75 backdrop-blur-xl flex items-end sm:items-center justify-center p-3 pb-7 sm:p-4"
    >
      <motion.div
        initial={{ y: 36, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 24, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[356px] rounded-[24px] bg-[#1c1c1e] p-5 relative overflow-hidden shadow-[0_24px_64px_rgba(0,0,0,0.8)]"
      >
        {/* Top Close Button */}
        <button
          type="button"
          data-testid="victory-modal-close-x"
          onClick={() => {
            vibrate(14);
            playTapSound(420, 0.035);
            onClose();
          }}
          aria-label="Закрыть окно подарка"
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 active:scale-90 flex items-center justify-center text-white/75 transition-transform cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Brand Emblem & Greeting (flat, clean hierarchy — zero nested borders) */}
        <div className="flex flex-col items-center text-center pt-1">
          <div
            className={`w-12 h-12 rounded-[14px] flex items-center justify-center mb-3 ${
              isGoldApple
                ? 'bg-[#c4ff00]/15 text-[#c4ff00]'
                : 'bg-[#005bff]/25 text-white'
            }`}
            aria-hidden="true"
          >
            {isGoldApple ? (
              <GoldAppleMark className="w-6 h-6" />
            ) : (
              <OzonMark className="w-6 h-6" />
            )}
          </div>

          <h3 className="text-[20px] font-bold tracking-[-0.02em] text-white leading-snug px-4">
            {isGoldApple ? 'Золотое Яблоко' : 'Сертификат OZON'}
          </h3>

          <p className="text-[13.5px] text-white/70 mt-2 leading-relaxed">
            С Новым 2027 Годом, родная! Пусть в новом году у тебя будет столько же радости, стиля и
            ярких моментов, и такой же мощный вайб, как на концерте VIPERR!
          </p>
        </div>

        {/* Single Flat Code Surface (no box inside box) */}
        <div className="mt-5 space-y-2.5">
          <div className="text-center py-3 px-4 rounded-[14px] bg-black/45 text-[16px] font-semibold tracking-[0.1em] text-white tabular-nums select-all">
            {code}
          </div>

          <button
            type="button"
            data-testid="copy-gift-code-btn"
            onClick={copyCode}
            className={`w-full h-[46px] px-4 rounded-[13px] font-semibold text-[15px] flex items-center justify-center gap-2 active:scale-[0.98] transition-all cursor-pointer ${
              isGoldApple
                ? 'bg-[#c4ff00] text-[#090b08]'
                : 'bg-[#0a84ff] text-white'
            }`}
          >
            {isCopied ? (
              <>
                <Check className="w-4 h-4 stroke-[2.5]" />
                <span>Скопировано</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 stroke-[2.2]" />
                <span>Скопировать код</span>
              </>
            )}
          </button>
        </div>

        <p className="text-[12px] text-white/45 text-center mt-3.5 leading-snug">
          Отправь скриншот этого экрана или код мне в личку, чтобы забрать настоящий сертификат.
        </p>

        <button
          type="button"
          data-testid="victory-modal-back-btn"
          onClick={() => {
            vibrate(14);
            playTapSound(380, 0.035);
            onClose();
          }}
          className="mt-3 w-full h-[44px] rounded-[13px] bg-white/[0.08] active:bg-white/[0.14] text-[15px] font-medium text-white/90 transition-colors cursor-pointer"
        >
          Вернуться в сейф
        </button>
      </motion.div>
    </motion.div>
  );
};
