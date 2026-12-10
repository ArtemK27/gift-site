import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Sparkles } from 'lucide-react';

interface RootNoteViewProps {
  isRootDecrypted: boolean;
  isSecondDigitRevealed: boolean;
  spoilerSparks: number[];
  onScratchSpoiler: () => void;
}

export const RootNoteView: React.FC<RootNoteViewProps> = ({
  isRootDecrypted,
  isSecondDigitRevealed,
  spoilerSparks,
  onScratchSpoiler,
}) => {
  if (!isRootDecrypted) {
    return (
      <div
        data-testid="root-note-locked"
        className="py-12 px-4 flex flex-col items-center text-center space-y-3"
      >
        <Lock className="w-9 h-9 text-[#eab308]" />
        <p className="text-[14px] text-zinc-300 leading-relaxed max-w-[265px]">
          Файл зашифрован протоколом SSH. Для чтения запустите дешифратор в приложении Консоль
          (&gt;_)
        </p>
      </div>
    );
  }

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

      <div className="pt-4 pb-1 text-[13px] font-semibold text-[#eab308] uppercase tracking-wider">
        Шпаргалка по VIP-Сейфу (00:00)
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
            <span className="text-zinc-400">Секретная пасхалка ROOT: </span>
            <span className="text-white">компромат на Игоря под защитной полоской</span>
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
                  className="w-full py-2.5 px-3 rounded-lg bg-zinc-900 text-xs font-mono font-bold text-[#eab308] tracking-wider flex items-center justify-center cursor-pointer"
                >
                  <span>[ ████████ НАЖМИ ЧТОБЫ СТЕРЕТЬ ]</span>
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
                    Секретная запись расшифрована ✨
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
