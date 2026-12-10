import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { Utc10TimeSnapshot } from '../../../utils/timeZoneUtils';

interface CountdownTimerTabProps {
  utc10Snap: Utc10TimeSnapshot;
  onTriggerCelebration: () => void;
}

const RING_CIRCUMFERENCE = 615.75;

export const CountdownTimerTab: React.FC<CountdownTimerTabProps> = ({
  utc10Snap,
  onTriggerCelebration,
}) => {
  const { days, hours, minutes, seconds } = utc10Snap.countdown;
  const ringRatio = utc10Snap.isNewYearReached ? 1 : seconds / 60;
  const shouldSmoothTransition = !utc10Snap.isNewYearReached && seconds !== 59;

  return (
    <motion.div
      key="timer-tab"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.18 }}
      className="space-y-5 pb-12 text-center"
    >
      <div className="pt-1 text-left">
        <h1 className="text-3xl font-extrabold tracking-tight text-white">Таймер 2027</h1>
        <p className="text-xs text-white/50 mt-0.5">Синхронизация с курантами</p>
      </div>

      <div className="relative w-56 h-56 mx-auto flex items-center justify-center my-4">
        <svg className="w-full h-full -rotate-90">
          <circle
            cx="112"
            cy="112"
            r="98"
            stroke="rgba(255, 255, 255, 0.08)"
            strokeWidth="8"
            fill="none"
          />
          <circle
            cx="112"
            cy="112"
            r="98"
            stroke={utc10Snap.isNewYearReached ? '#34d399' : '#ff9f0a'}
            strokeWidth="8"
            strokeDasharray={RING_CIRCUMFERENCE}
            strokeDashoffset={RING_CIRCUMFERENCE * (1 - ringRatio)}
            strokeLinecap="round"
            fill="none"
            className={shouldSmoothTransition ? 'transition-[stroke-dashoffset] duration-700 ease-linear' : ''}
          />
        </svg>

        <div className="absolute flex flex-col items-center">
          {!utc10Snap.isNewYearReached && days > 0 && (
            <span
              data-testid="timer-countdown-days"
              className="text-sm font-mono font-bold text-[#ff9f0a] tracking-wide mb-0.5"
            >
              {days}д
            </span>
          )}
          <span
            data-testid="timer-countdown-hms"
            className={`${
              !utc10Snap.isNewYearReached && days > 0 ? 'text-[30px]' : 'text-4xl'
            } font-light font-mono text-white tracking-tight tabular-nums leading-none`}
          >
            {utc10Snap.isNewYearReached
              ? utc10Snap.elapsedIn2027Hms
              : `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(
                  seconds
                ).padStart(2, '0')}`}
          </span>
          <span
            className={`text-xs font-medium uppercase tracking-widest mt-1.5 ${
              utc10Snap.isNewYearReached ? 'text-emerald-400' : 'text-[#ff9f0a]'
            }`}
          >
            {utc10Snap.isNewYearReached ? 'Уже в 2027 ✨' : 'До 2027 года'}
          </span>
        </div>
      </div>

      <div className="bg-[#1c1c1e] rounded-2xl p-4 border border-white/10 text-left space-y-2">
        <div className="text-sm font-semibold text-white flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#ff9f0a]" />
          <span>Праздничный салют 2027</span>
        </div>
        <p className="text-xs text-white/60">
          В полночь сработают праздничные конфетти и главный сюрприз в сейфе!
        </p>

        <button
          type="button"
          onClick={onTriggerCelebration}
          className="w-full mt-2 py-2.5 rounded-xl bg-gradient-to-r from-[#ff9f0a] to-[#ff453a] active:scale-[0.98] text-black font-bold text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-1.5 transition-all"
        >
          <Sparkles className="w-4 h-4" />
          <span>Запустить салют прямо сейчас!</span>
        </button>
      </div>
    </motion.div>
  );
};
