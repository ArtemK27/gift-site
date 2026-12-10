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
            'radial-gradient(ellipse 85% 95% at 100% 0%, rgba(196, 255, 0, 0.22) 0%, rgba(196, 255, 0, 0.04) 44%, transparent 72%), linear-gradient(145deg, #141812 0%, #0d0f0c 55%, #090b08 100%)',
          boxShadow:
            selectedGift === 'goldapple'
              ? '0 16px 38px rgba(0,0,0,0.8), 0 0 0 1.5px rgba(196,255,0,0.75), inset 0 1px 0 rgba(196,255,0,0.45)'
              : '0 16px 36px rgba(0,0,0,0.78), 0 0 0 1px rgba(196,255,0,0.3), inset 0 1px 0 rgba(255,255,255,0.12)',
        }}
        className="group relative w-full rounded-[20px] px-5 py-4 text-left overflow-hidden flex flex-col justify-between min-h-[138px] transition-shadow duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c4ff00]"
      >
        {/* Subtle Diagonal Metallic Foil Sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60 group-hover:opacity-90 transition-opacity duration-300"
          style={{
            backgroundImage:
              'linear-gradient(120deg, transparent 28%, rgba(196,255,0,0.06) 48%, rgba(255,255,255,0.05) 54%, transparent 72%)',
          }}
        />

        {/* Top Row: Minimalist Gold Apple Mark & Wordmark */}
        <div className="relative z-10 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="w-10 h-10 rounded-[13px] shrink-0 flex items-center justify-center bg-[#c4ff00]/15 border border-[#c4ff00]/35 text-[#c4ff00]"
              aria-hidden="true"
            >
              <GoldAppleMark className="w-5 h-5" />
            </span>

            <div className="min-w-0">
              <div className="text-[16px] font-extrabold uppercase tracking-[0.03em] text-white leading-tight">
                Золотое Яблоко
              </div>
              <div className="text-[12px] text-[#aeb99c] mt-0.5 leading-snug">
                Сертификат · Красота и уход
              </div>
            </div>
          </div>

          <span
            aria-hidden="true"
            className="w-8 h-8 rounded-full shrink-0 bg-[#c4ff00] text-[#090b08] flex items-center justify-center shadow-[0_4px_14px_rgba(196,255,0,0.3)] group-hover:scale-105 transition-transform"
          >
            <ArrowUpRight className="w-4 h-4 stroke-[2.4]" />
          </span>
        </div>

        {/* Bottom Row: Symmetrical Wallet Footer with Signature Acid-Lime Dot */}
        <div className="relative z-10 flex items-center justify-between pt-3 mt-3 border-t border-white/10">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-mono tracking-[0.16em] text-[#b8d46e]/90 uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-[#c4ff00] shadow-[0_0_8px_#c4ff00]" />
            GOLD APPLE · GIFT PASS
          </span>
          <span className="text-[12px] font-semibold text-[#c4ff00] tracking-tight">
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
            'radial-gradient(ellipse 75% 95% at 100% 100%, rgba(249, 17, 85, 0.34) 0%, rgba(249, 17, 85, 0.06) 46%, transparent 72%), linear-gradient(135deg, #005bff 0%, #0d2e84 48%, #071436 100%)',
          boxShadow:
            selectedGift === 'ozon'
              ? '0 16px 38px rgba(0,0,0,0.8), 0 0 0 1.5px rgba(249,17,85,0.85), inset 0 1px 0 rgba(255,255,255,0.35)'
              : '0 16px 36px rgba(0,0,0,0.78), 0 0 0 1px rgba(96,165,250,0.34), inset 0 1px 0 rgba(255,255,255,0.28)',
        }}
        className="group relative w-full rounded-[20px] px-5 py-4 text-left overflow-hidden flex flex-col justify-between min-h-[138px] transition-shadow duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f91155]"
      >
        {/* Specular Glass Top Sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-70 group-hover:opacity-95 transition-opacity duration-300"
          style={{
            backgroundImage:
              'linear-gradient(125deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.03) 34%, transparent 60%)',
          }}
        />

        {/* Top Row: Bold OZON Wordmark & Signature Magenta Accent */}
        <div className="relative z-10 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="w-10 h-10 rounded-[13px] shrink-0 flex items-center justify-center bg-white/15 border border-white/25 backdrop-blur-sm"
              aria-hidden="true"
            >
              <OzonMark className="w-5 h-5" />
            </span>

            <div className="min-w-0">
              <div className="text-[18px] font-black uppercase tracking-[0.08em] text-white leading-none">
                OZON
              </div>
              <div className="text-[12px] text-blue-100/85 mt-1 leading-snug">
                Сертификат · На любые желания
              </div>
            </div>
          </div>

          <span
            aria-hidden="true"
            className="w-8 h-8 rounded-full shrink-0 bg-white text-[#071436] flex items-center justify-center shadow-[0_4px_14px_rgba(0,0,0,0.3)] group-hover:scale-105 transition-transform"
          >
            <ArrowUpRight className="w-4 h-4 stroke-[2.4]" />
          </span>
        </div>

        {/* Bottom Row: Symmetrical Wallet Footer with Signature Magenta Dot */}
        <div className="relative z-10 flex items-center justify-between pt-3 mt-3 border-t border-white/15">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-mono tracking-[0.16em] text-blue-100/85 uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-[#f91155] shadow-[0_0_8px_#f91155]" />
            OZON · GIFT PASS
          </span>
          <span className="text-[12px] font-semibold text-white tracking-tight">
            Выбрать
          </span>
        </div>
      </motion.button>
    </motion.div>
  );
};
