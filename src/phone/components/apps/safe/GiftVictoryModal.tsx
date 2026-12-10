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

  const copyButtonStyle: React.CSSProperties = isGoldApple
    ? {
        backgroundColor: isCopied ? '#dcff66' : '#c4ff00',
        color: '#090b08',
        boxShadow: isCopied
          ? '0 8px 24px rgba(196, 255, 0, 0.4)'
          : '0 6px 20px rgba(196, 255, 0, 0.28)',
      }
    : isCopied
    ? {
        backgroundColor: '#ffffff',
        color: '#071436',
        boxShadow: '0 8px 24px rgba(255, 255, 255, 0.28)',
      }
    : {
        backgroundImage: 'linear-gradient(90deg, #005bff 0%, #f91155 100%)',
        color: '#ffffff',
        boxShadow: '0 8px 22px rgba(249, 17, 85, 0.32)',
      };

  return (
    <motion.div
      data-testid="gift-victory-modal"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      onClick={onClose}
      className="absolute inset-0 z-50 bg-black/80 backdrop-blur-xl flex items-center justify-center p-4 pb-10"
    >
      <motion.div
        initial={{ scale: 0.92, y: 18, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.94, y: 12, opacity: 0 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundImage: isGoldApple
            ? 'radial-gradient(ellipse 95% 55% at 50% 0%, rgba(196, 255, 0, 0.18) 0%, rgba(196, 255, 0, 0.03) 48%, transparent 78%), linear-gradient(180deg, #131611 0%, #0b0d0a 100%)'
            : 'radial-gradient(ellipse 85% 55% at 20% 0%, rgba(0, 91, 255, 0.32) 0%, transparent 65%), radial-gradient(ellipse 75% 45% at 95% 8%, rgba(249, 17, 85, 0.24) 0%, transparent 65%), linear-gradient(180deg, #0d193a 0%, #080e22 100%)',
          boxShadow: isGoldApple
            ? '0 28px 70px rgba(0,0,0,0.92), 0 0 0 1px rgba(196,255,0,0.34), inset 0 1px 0 rgba(196,255,0,0.35)'
            : '0 28px 70px rgba(0,0,0,0.92), 0 0 0 1px rgba(96,165,250,0.36), inset 0 1px 0 rgba(255,255,255,0.24)',
        }}
        className="w-full max-w-[346px] rounded-[24px] p-5 relative overflow-hidden"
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
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/15 active:scale-90 flex items-center justify-center text-zinc-300 hover:text-white transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Brand Emblem */}
        <div className="flex flex-col items-center text-center pt-1">
          <div
            className={`w-[52px] h-[52px] rounded-2xl flex items-center justify-center mb-3.5 ${
              isGoldApple
                ? 'bg-[#c4ff00]/15 border border-[#c4ff00]/40 text-[#c4ff00]'
                : 'bg-white/15 border border-white/25 text-white'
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
            {isGoldApple ? 'Сертификат в Золотое Яблоко' : 'Сертификат OZON'}
          </h3>

          <p
            className={`text-[13px] mt-2.5 leading-relaxed ${
              isGoldApple ? 'text-zinc-300' : 'text-blue-100/90'
            }`}
          >
            С Новым 2027 Годом, родная! Пусть в новом году у тебя будет столько же радости, сколько
            хунтуней у Мо Жаня, и такой же мощный вайб, как на концерте VIPERR!
          </p>
        </div>

        {/* Code Display + Tactile Brand-Matched Copy Button */}
        <div
          className={`mt-4 rounded-2xl p-3.5 border ${
            isGoldApple
              ? 'bg-black/50 border-[#c4ff00]/25'
              : 'bg-[#040917]/65 border-blue-300/25'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <span
              className={`text-[10px] font-mono uppercase tracking-[0.14em] ${
                isGoldApple ? 'text-[#b8d46e]' : 'text-blue-200/80'
              }`}
            >
              Код сертификата
            </span>
            <span className="text-[10px] font-mono text-zinc-400">NY · 2027</span>
          </div>

          <div className="text-center py-2 px-3 rounded-xl bg-white/[0.05] border border-white/10 font-mono text-[15px] font-bold tracking-[0.12em] text-white select-all">
            {code}
          </div>

          <button
            type="button"
            data-testid="copy-gift-code-btn"
            onClick={copyCode}
            style={copyButtonStyle}
            className={`mt-2.5 w-full py-2.5 px-4 rounded-xl font-bold text-[13px] flex items-center justify-center gap-2 active:scale-[0.98] transition-transform focus-visible:outline-none focus-visible:ring-2 ${
              isGoldApple
                ? 'focus-visible:ring-[#c4ff00]'
                : 'focus-visible:ring-[#f91155]'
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

        <p
          className={`text-[12px] text-center mt-3.5 leading-snug ${
            isGoldApple ? 'text-zinc-400' : 'text-blue-200/75'
          }`}
        >
          Отправь скриншот этого экрана или скопированный код мне в личку, чтобы забрать настоящий
          сертификат.
        </p>

        <button
          type="button"
          data-testid="victory-modal-back-btn"
          onClick={() => {
            vibrate(14);
            playTapSound(380, 0.035);
            onClose();
          }}
          className="mt-3.5 w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 active:scale-[0.98] text-[13px] font-medium text-zinc-200 transition-transform"
        >
          Вернуться в сейф
        </button>
      </motion.div>
    </motion.div>
  );
};
