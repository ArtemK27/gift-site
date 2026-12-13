import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles } from 'lucide-react';

interface RootNoteViewProps {
  isSecondDigitRevealed: boolean;
  spoilerSparks: number[];
  onScratchSpoiler: () => void;
}

export const RootNoteView: React.FC<RootNoteViewProps> = ({
  isSecondDigitRevealed,
  spoilerSparks,
  onScratchSpoiler,
}) => {
  return (
    <div data-testid="root-note-unlocked" className="text-[15px] leading-relaxed text-white">
      <div className="py-3 border-b border-white/[0.07]">
        <span className="text-zinc-400">Wi-Fi пентхауса: </span>
        <span className="font-mono font-semibold text-white">VIP_Birkin_5G</span>
        <div className="text-xs text-zinc-500 mt-0.5">
          Пароль: <span className="font-mono text-zinc-300">ne_trogai_sumku_2027</span>
        </div>
      </div>

      <div className="py-3 border-b border-white/[0.07]">
        <span className="text-zinc-400">Домофон: </span>
        <span className="font-mono font-semibold text-white">2027#</span>
        <div className="text-xs text-zinc-500 mt-0.5">
          Если приехал Игорь Синяк с 10 чемоданами — впускать, шампанское у него
        </div>
      </div>

      <div className="pt-4 pb-1 text-[13px] font-semibold text-[#ffd60a]">
        Шпаргалка по VIP-Сейфу
      </div>

      <div className="divide-y divide-white/[0.07]">
        <div className="py-3 text-[15px]">
          <span className="text-zinc-400">Первые 2 цифры: </span>
          <span className="text-white">в общем чате ПодвалГрама (доведи Игоря до паники)</span>
        </div>

        <div className="py-3 text-[15px]">
          <span className="text-zinc-400">Последние 2 цифры: </span>
          <span className="text-white">в приложении Сапёр (всего 4 мины на поле 6×6)</span>
        </div>

        <div className="py-3 space-y-2">
          <div className="text-[15px]">
            <span className="text-zinc-400">Компромат на Игоря: </span>
            <span className="text-white">спрятан под защитной полоской</span>
          </div>

          <div className="relative pt-1">
            <AnimatePresence mode="wait">
              {!isSecondDigitRevealed ? (
                <motion.button
                  key="spoiler-bar"
                  type="button"
                  data-testid="root-note-spoiler-btn"
                  whileTap={{ scale: 0.98 }}
                  onClick={onScratchSpoiler}
                  className="w-full py-2.5 px-3.5 rounded-[10px] bg-[#1c1c1e] active:bg-[#2c2c2e] text-[13px] font-medium text-[#ffd60a] flex items-center justify-center cursor-pointer transition-colors"
                >
                  <span>Скрытая строка — нажмите, чтобы раскрыть</span>
                </motion.button>
              ) : (
                <motion.div
                  key="revealed-digit"
                  data-testid="root-note-revealed-digit"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="relative py-2 text-[14px] font-mono font-bold text-[#eab308] flex flex-col gap-1"
                >
                  <span>«Игорь реально ставит 24 везде — даже на замок чемодана!»</span>
                  <span className="text-xs text-zinc-500 font-sans font-normal">
                    Секретная запись открыта ✨
                  </span>

                  {spoilerSparks.map((s) => (
                    <motion.span
                      key={s}
                      initial={{ opacity: 1, scale: 0.5, x: 0, y: 0 }}
                      animate={{
                        opacity: 0,
                        scale: 1.3,
                        x: (s % 2 === 0 ? 1 : -1) * (15 + s * 6),
                        y: -18 - (s % 3) * 8,
                      }}
                      transition={{ duration: 0.55 }}
                      className="pointer-events-none absolute left-1/2 top-1/2 text-[#eab308]"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                    </motion.span>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};
