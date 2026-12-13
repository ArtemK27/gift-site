import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

export type GiftChoice = 'goldapple' | 'ozon';

interface GiftSelectionCardsProps {
  selectedGift: GiftChoice | null;
  onSelectGift: (type: GiftChoice) => void;
}

/** Distinctive minimalist Gold Apple geometric emblem (botanical apple ring + 4-point beauty spark). */
export const GoldAppleMark: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 6.8C13.6 6.8 15.1 6.1 16.5 6.8C18.8 7.9 19.6 11.4 18.6 15C17.8 17.8 15.8 20 13.7 20C12.8 20 12.4 19.5 12 19.5C11.6 19.5 11.2 20 10.3 20C8.2 20 6.2 17.8 5.4 15C4.4 11.4 5.2 7.9 7.5 6.8C8.9 6.1 10.4 6.8 12 6.8Z"
      stroke="#c4ff00"
      strokeWidth="1.9"
      strokeLinejoin="round"
    />
    <path
      d="M12 6.4C12.3 4.6 13.5 3.3 15.4 3"
      stroke="#c4ff00"
      strokeWidth="1.9"
      strokeLinecap="round"
    />
    <path
      d="M12 10.2L12.7 12.3L14.8 13L12.7 13.7L12 15.8L11.3 13.7L9.2 13L11.3 12.3L12 10.2Z"
      fill="#c4ff00"
    />
  </svg>
);

export const OzonMark: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="7.2" stroke="#ffffff" strokeWidth="2.8" />
    <circle cx="17.8" cy="6.2" r="2.5" fill="#f91155" />
  </svg>
);

export const GiftSelectionCards: React.FC<GiftSelectionCardsProps> = ({
  selectedGift,
  onSelectGift,
}) => {
  return (
    <motion.div
      key="gift-choices"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
      data-testid="gift-selection-grid"
      className="w-full flex flex-col gap-3"
    >
      {/* Card 1: ЗОЛОТОЕ ЯБЛОКО — Matte Obsidian & Acid-Lime Apple Wallet Pass */}
      <motion.button
        type="button"
        data-testid="gift-card-goldapple"
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.985 }}
        disabled={selectedGift !== null}
        onClick={() => onSelectGift('goldapple')}
        style={{
          backgroundImage:
            'radial-gradient(ellipse 85% 95% at 100% 0%, rgba(196, 255, 0, 0.16) 0%, transparent 68%), linear-gradient(145deg, #161a14 0%, #10120f 100%)',
        }}
        className="group relative w-full rounded-[20px] px-5 py-4 text-left overflow-hidden flex flex-col justify-between min-h-[132px] shadow-[0_12px_30px_rgba(0,0,0,0.55)] transition-transform duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c4ff00] cursor-pointer"
      >
        <div className="relative z-10 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="w-10 h-10 rounded-[12px] shrink-0 flex items-center justify-center bg-[#c4ff00]/15 text-[#c4ff00]"
              aria-hidden="true"
            >
              <GoldAppleMark className="w-5 h-5" />
            </span>

            <div className="min-w-0">
              <div className="text-[16px] font-bold tracking-tight text-white leading-tight">
                Золотое Яблоко
              </div>
              <div className="text-[12.5px] text-white/55 mt-0.5 leading-snug">
                Сертификат · Красота и уход
              </div>
            </div>
          </div>

          <span
            aria-hidden="true"
            className="w-8 h-8 rounded-full shrink-0 bg-[#c4ff00] text-[#090b08] flex items-center justify-center group-hover:scale-105 transition-transform"
          >
            <ArrowUpRight className="w-4 h-4 stroke-[2.4]" />
          </span>
        </div>

        <div className="relative z-10 flex items-center justify-between pt-3 mt-3 border-t border-white/[0.08]">
          <span className="text-[11.5px] text-white/45">
            Подарочный сертификат
          </span>
          <span className="text-[13px] font-semibold text-[#c4ff00]">
            Выбрать
          </span>
        </div>
      </motion.button>

      {/* Card 2: OZON — Deep Sapphire-Cobalt & Magenta Accent Apple Wallet Pass */}
      <motion.button
        type="button"
        data-testid="gift-card-ozon"
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.985 }}
        disabled={selectedGift !== null}
        onClick={() => onSelectGift('ozon')}
        style={{
          backgroundImage:
            'radial-gradient(ellipse 75% 95% at 100% 100%, rgba(249, 17, 85, 0.28) 0%, transparent 68%), linear-gradient(135deg, #005bff 0%, #0e2c7a 55%, #09173b 100%)',
        }}
        className="group relative w-full rounded-[20px] px-5 py-4 text-left overflow-hidden flex flex-col justify-between min-h-[132px] shadow-[0_12px_30px_rgba(0,0,0,0.55)] transition-transform duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f91155] cursor-pointer"
      >
        <div className="relative z-10 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="w-10 h-10 rounded-[12px] shrink-0 flex items-center justify-center bg-white/15"
              aria-hidden="true"
            >
              <OzonMark className="w-5 h-5" />
            </span>

            <div className="min-w-0">
              <div className="text-[17px] font-bold tracking-[0.04em] text-white leading-tight">
                OZON
              </div>
              <div className="text-[12.5px] text-white/75 mt-0.5 leading-snug">
                Сертификат · На любые желания
              </div>
            </div>
          </div>

          <span
            aria-hidden="true"
            className="w-8 h-8 rounded-full shrink-0 bg-white text-[#09173b] flex items-center justify-center group-hover:scale-105 transition-transform"
          >
            <ArrowUpRight className="w-4 h-4 stroke-[2.4]" />
          </span>
        </div>

        <div className="relative z-10 flex items-center justify-between pt-3 mt-3 border-t border-white/[0.12]">
          <span className="text-[11.5px] text-white/65">
            Подарочный сертификат
          </span>
          <span className="text-[13px] font-semibold text-white">
            Выбрать
          </span>
        </div>
      </motion.button>
    </motion.div>
  );
};
