import React from 'react';
import { motion } from 'framer-motion';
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
      transition={{ duration: 0.16 }}
      className="space-y-4 pb-8 text-center"
    >
      <div className="pt-1 text-left">
        <h1 className="text-[30px] font-bold tracking-[-0.025em] text-white leading-tight">
          Таймер
        </h1>
      </div>

      <div className="relative w-[196px] h-[196px] mx-auto flex items-center justify-center my-1">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 224 224">
          <circle
            cx="112"
            cy="112"
            r="98"
            stroke="rgba(255, 255, 255, 0.1)"
            strokeWidth="5"
            fill="none"
          />
          <circle
            cx="112"
            cy="112"
            r="98"
            stroke={utc10Snap.isNewYearReached ? '#30d158' : '#ff9f0a'}
            strokeWidth="5"
            strokeDasharray={RING_CIRCUMFERENCE}
            strokeDashoffset={RING_CIRCUMFERENCE * (1 - ringRatio)}
            strokeLinecap="round"
            fill="none"
            className={
              shouldSmoothTransition ? 'transition-[stroke-dashoffset] duration-700 ease-linear' : ''
            }
          />
        </svg>

        <div className="absolute flex flex-col items-center">
          {!utc10Snap.isNewYearReached && days > 0 && (
            <span
              data-testid="timer-countdown-days"
              className="text-[14px] font-medium text-[#ff9f0a] tabular-nums mb-1"
            >
              {days} дн.
            </span>
          )}
          <span
            data-testid="timer-countdown-hms"
            className={`${
              !utc10Snap.isNewYearReached && days > 0 ? 'text-[34px]' : 'text-[40px]'
            } font-light text-white tracking-tight tabular-nums leading-none`}
          >
            {utc10Snap.isNewYearReached
              ? utc10Snap.elapsedIn2027Hms
              : `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(
                  seconds
                ).padStart(2, '0')}`}
          </span>
          <span
            className={`text-[12.5px] mt-2 ${
              utc10Snap.isNewYearReached ? 'text-[#30d158]' : 'text-white/45'
            }`}
          >
            {utc10Snap.isNewYearReached ? 'Уже в 2027' : 'До 2027 года'}
          </span>
        </div>
      </div>

      <div className="rounded-[16px] bg-[#1c1c1e] p-4 text-left space-y-3">
        <div>
          <div className="text-[15px] font-semibold text-white">Праздничный салют</div>
          <p className="text-[13px] text-white/50 mt-0.5 leading-snug">
            В полночь сработают конфетти и главный сюрприз в сейфе.
          </p>
        </div>

        <button
          type="button"
          onClick={onTriggerCelebration}
          className="w-full h-[44px] rounded-[12px] bg-[#ff9f0a] active:bg-[#e08900] text-black font-semibold text-[15px] transition-colors cursor-pointer"
        >
          Запустить салют
        </button>
      </div>
    </motion.div>
  );
};
