import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { ChevronLeft, Lock, Unlock, RotateCcw, X } from 'lucide-react';
import { vibrate, playTapSound, playUnlockSound } from '../../../utils/haptics';
import { useSettings } from '../../../context/SettingsContext';
import { SafeBreachStage } from './SafeBreachStage';
import { SafePinPad } from './SafePinPad';
import { FrostedVoucherCard } from './FrostedVoucherCard';
import { GiftChoice, GiftSelectionCards } from './GiftSelectionCards';
import { GiftVictoryModal } from './GiftVictoryModal';

interface SafeAppProps {
  onBack: () => void;
}

interface StoredSafeState {
  isUnlocked: boolean;
  isBreachCompleted: boolean;
  isScratchedOff: boolean;
  selectedGift: GiftChoice | null;
}

const SAFE_STORAGE_KEY = 'ios18_safe_state_v1';

const DEFAULT_SAFE_STATE: StoredSafeState = {
  isUnlocked: false,
  isBreachCompleted: false,
  isScratchedOff: false,
  selectedGift: null,
};

function loadStoredSafe(): StoredSafeState {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const raw = window.localStorage.getItem(SAFE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          isUnlocked: Boolean(parsed.isUnlocked),
          isBreachCompleted: Boolean(parsed.isBreachCompleted),
          isScratchedOff: Boolean(parsed.isScratchedOff),
          selectedGift:
            parsed.selectedGift === 'goldapple' || parsed.selectedGift === 'ozon'
              ? parsed.selectedGift
              : null,
        };
      }
    } catch {
      // Fallback
    }
  }
  return DEFAULT_SAFE_STATE;
}

export const SafeApp: React.FC<SafeAppProps> = ({ onBack }) => {
  const { cipherCode } = useSettings();
  const [safeState, setSafeState] = useState<StoredSafeState>(loadStoredSafe);

  const { isUnlocked, isBreachCompleted, isScratchedOff, selectedGift } = safeState;

  useEffect(() => {
    try {
      window.localStorage.setItem(SAFE_STORAGE_KEY, JSON.stringify(safeState));
    } catch {
      // Ignore
    }
  }, [safeState]);

  useEffect(() => {
    const onReset = () => {
      setSafeState(DEFAULT_SAFE_STATE);
      try {
        window.localStorage.removeItem(SAFE_STORAGE_KEY);
      } catch {
        // Ignore
      }
    };
    window.addEventListener('ios18_quest_reset', onReset);
    return () => window.removeEventListener('ios18_quest_reset', onReset);
  }, []);

  const handleUnlockSuccess = useCallback(() => {
    setSafeState((prev) => ({
      ...prev,
      isUnlocked: true,
      isBreachCompleted: false,
    }));
  }, []);

  const handleBreachComplete = useCallback(() => {
    setSafeState((prev) => ({ ...prev, isBreachCompleted: true }));
  }, []);

  const handleScratchComplete = useCallback(() => {
    setSafeState((prev) => ({ ...prev, isScratchedOff: true }));
    vibrate([50, 90, 180]);
    playUnlockSound();
    confetti({
      particleCount: 95,
      spread: 80,
      origin: { y: 0.42 },
      colors: ['#e0f2fe', '#7dd3fc', '#f3dda9', '#ffffff'],
    });
  }, []);

  const handleSelectGift = useCallback((type: GiftChoice) => {
    vibrate([35, 55, 110]);
    playUnlockSound();
    setSafeState((prev) => ({ ...prev, selectedGift: type }));

    confetti({
      particleCount: 120,
      spread: 90,
      origin: { y: 0.5 },
      colors:
        type === 'goldapple'
          ? ['#c4ff00', '#e4ff80', '#ffffff', '#27272a']
          : ['#005bff', '#f91155', '#60a5fa', '#ffffff'],
    });
  }, []);

  return (
    <div className="relative w-full h-full flex flex-col bg-[#06070a] text-white select-none z-30 overflow-hidden">
      {/* Subtle Architectural Vault Ambient Lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 80% 42% at 50% 0%, rgba(148, 163, 184, 0.09) 0%, transparent 65%), radial-gradient(ellipse 65% 40% at 50% 100%, rgba(230, 200, 138, 0.05) 0%, transparent 70%)',
        }}
      />

      {/* Sleek Obsidian Top Navigation Bar */}
      <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-white/[0.08] bg-[#080a0f]/90 backdrop-blur-xl z-40 shrink-0">
        <div className="flex items-center gap-1.5 min-w-0">
          <button
            type="button"
            onClick={() => {
              vibrate(14);
              onBack();
            }}
            aria-label="Назад из Сейфа"
            className="w-8 h-8 -ml-1 rounded-full hover:bg-white/[0.08] active:scale-90 flex items-center justify-center transition-all text-zinc-300"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-[15px] font-semibold tracking-[-0.015em] text-zinc-100 truncate">
            VIP Сейф
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {isUnlocked && isBreachCompleted && (
            <button
              type="button"
              data-testid="replay-breach-btn"
              onClick={() => {
                vibrate(18);
                playTapSound(480, 0.04);
                setSafeState((prev) => ({ ...prev, isBreachCompleted: false }));
              }}
              className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-zinc-200 border border-white/[0.12] text-[10px] font-mono font-semibold transition-all cursor-pointer active:scale-95"
              title="Повторить анимацию взлома"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Шлюз</span>
            </button>
          )}

          <div
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-mono tracking-[0.1em] ${
              isUnlocked && isBreachCompleted
                ? 'bg-emerald-500/10 border-emerald-400/30 text-emerald-200'
                : isUnlocked
                ? 'bg-[#e6c88a]/15 border-[#e6c88a]/35 text-[#f3dda9]'
                : 'bg-white/[0.05] border-white/[0.12] text-zinc-300'
            }`}
          >
            {isUnlocked && isBreachCompleted ? (
              <>
                <Unlock className="w-3 h-3 text-emerald-300" />
                <span>ОТКРЫТО</span>
              </>
            ) : isUnlocked ? (
              <>
                <Lock className="w-3 h-3 text-[#f3dda9]" />
                <span>ШЛЮЗ</span>
              </>
            ) : (
              <>
                <Lock className="w-3 h-3 text-[#e6c88a]" />
                <span>ЗАКРЫТО</span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              vibrate(14);
              playTapSound(400, 0.04);
              onBack();
            }}
            aria-label="Закрыть сейф"
            className="w-7 h-7 rounded-full bg-white/[0.07] hover:bg-white/[0.14] active:scale-90 flex items-center justify-center text-zinc-300 transition-all ml-0.5"
            title="Закрыть приложение"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Content Viewport (pb-12 clears the iOS Home Indicator cleanly) */}
      <div
        className={`relative flex-1 min-h-0 overflow-y-auto px-4 pb-12 flex flex-col items-center overscroll-contain touch-pan-y ${
          !isUnlocked || (isBreachCompleted && !isScratchedOff)
            ? 'justify-center py-4'
            : 'justify-start pt-4'
        }`}
      >
        {!isUnlocked ? (
          <SafePinPad cipherCode={cipherCode} onUnlockSuccess={handleUnlockSuccess} />
        ) : !isBreachCompleted ? (
          <SafeBreachStage onBreachComplete={handleBreachComplete} />
        ) : (
          <motion.div
            key="vault-revealed-content"
            layout
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-[358px] flex flex-col items-center justify-start gap-4"
          >
            {/* Subtle Ambient Cryo Glow behind frosted voucher while scratching */}
            {!isScratchedOff && (
              <div
                aria-hidden="true"
                className="pointer-events-none fixed inset-x-0 top-1/2 -translate-y-1/2 h-64 opacity-50"
                style={{
                  backgroundImage:
                    'radial-gradient(ellipse 68% 60% at 50% 50%, rgba(125,211,252,0.16) 0%, rgba(230,200,138,0.06) 45%, transparent 75%)',
                }}
              />
            )}

            <motion.div layout="position" className="w-full relative z-10">
              <FrostedVoucherCard
                isScratchedOff={isScratchedOff}
                onScratchComplete={handleScratchComplete}
              />
            </motion.div>

            {!isScratchedOff ? (
              <motion.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15, duration: 0.3 }}
                className="text-[13px] text-zinc-400 text-center leading-relaxed max-w-[260px]"
              >
                Проведите пальцем по карте, чтобы снять иней и открыть выбор подарка
              </motion.p>
            ) : (
              <AnimatePresence>
                <div className="w-full flex flex-col gap-2.5">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-[13px] font-semibold tracking-[-0.01em] text-zinc-200">
                      Выбери сертификат
                    </span>
                    <span className="text-[11px] text-zinc-400">2 варианта</span>
                  </div>
                  <GiftSelectionCards
                    selectedGift={selectedGift}
                    onSelectGift={handleSelectGift}
                  />
                </div>
              </AnimatePresence>
            )}
          </motion.div>
        )}
      </div>

      <AnimatePresence>
        {selectedGift && (
          <GiftVictoryModal
            selectedGift={selectedGift}
            onClose={() => setSafeState((prev) => ({ ...prev, selectedGift: null }))}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default SafeApp;
