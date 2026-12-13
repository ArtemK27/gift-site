import React from 'react';
import { motion } from 'framer-motion';
import { Utc10TimeSnapshot } from '../../../utils/timeZoneUtils';

interface WorldClockTabProps {
  currentTime: Date;
  utc10Snap: Utc10TimeSnapshot;
  onTriggerCelebration: () => void;
}

export const WorldClockTab: React.FC<WorldClockTabProps> = ({
  currentTime,
  utc10Snap,
  onTriggerCelebration,
}) => {
  const { days, hours, minutes, seconds } = utc10Snap.countdown;

  const formatCityTimeFromUtc10 = (offsetFromUtc10Hours: number) => {
    const utc10Ms = currentTime.getTime() + (10 + offsetFromUtc10Hours) * 3600000;
    const d = new Date(utc10Ms);
    const hh = String(d.getUTCHours()).padStart(2, '0');
    const mm = String(d.getUTCMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  };

  return (
    <motion.div
      key="world-tab"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.16 }}
      className="space-y-5 pb-10"
    >
      <div className="pt-1 flex items-baseline justify-between">
        <h1 className="text-[30px] font-bold tracking-[-0.025em] text-white leading-tight">
          Мировые часы
        </h1>
        <span className="text-[13px] text-[#ff9f0a] tabular-nums">{utc10Snap.hms}</span>
      </div>

      {/* Single Clean Surface for 2027 Countdown — zero nested boxes */}
      {utc10Snap.isNewYearReached ? (
        <div
          data-testid="clock-2027-elapsed-banner"
          className="px-4 py-3.5 rounded-[14px] bg-[#1c1c1e] flex items-center justify-between gap-2"
        >
          <div className="text-[14px] text-white/90">
            В 2027 году уже{' '}
            <span className="font-semibold text-[#30d158] tabular-nums">
              {utc10Snap.elapsedIn2027Hms}
            </span>
          </div>
          <span className="text-[12px] text-white/40 shrink-0">UTC+10</span>
        </div>
      ) : (
        <div className="rounded-[16px] bg-[#1c1c1e] p-4">
          <div className="flex items-center justify-between text-[12.5px] text-white/50">
            <span>До 2027 года · UTC+10</span>
            <button
              type="button"
              onClick={onTriggerCelebration}
              className="text-[#ff9f0a] font-medium active:opacity-60 cursor-pointer"
            >
              Салют
            </button>
          </div>

          <div className="grid grid-cols-4 gap-2 text-center pt-3 pb-1">
            <div>
              <div className="text-[28px] font-light text-white tabular-nums leading-none">
                {days}
              </div>
              <div className="text-[11px] text-white/45 mt-1.5">дн.</div>
            </div>
            <div>
              <div className="text-[28px] font-light text-white tabular-nums leading-none">
                {String(hours).padStart(2, '0')}
              </div>
              <div className="text-[11px] text-white/45 mt-1.5">ч</div>
            </div>
            <div>
              <div className="text-[28px] font-light text-white tabular-nums leading-none">
                {String(minutes).padStart(2, '0')}
              </div>
              <div className="text-[11px] text-white/45 mt-1.5">мин</div>
            </div>
            <div>
              <div className="text-[28px] font-light text-[#ff9f0a] tabular-nums leading-none">
                {String(seconds).padStart(2, '0')}
              </div>
              <div className="text-[11px] text-[#ff9f0a]/75 mt-1.5">сек</div>
            </div>
          </div>
        </div>
      )}

      {/* Authentic Apple Clock Hairline City List */}
      <div className="divide-y divide-white/[0.12] border-y border-white/[0.12]">
        <div className="py-3.5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[12.5px] text-white/45">Сегодня, UTC+10 (МСК+7)</div>
            <div className="text-[21px] font-normal text-white leading-snug">Новогодняя ночь</div>
            <div className="text-[12px] text-[#30d158] mt-0.5 tabular-nums">
              {utc10Snap.isNewYearReached
                ? `В 2027 уже ${utc10Snap.elapsedIn2027Hms}`
                : `Осталось ${days} дн. ${utc10Snap.countdown.hmsFormatted}`}
            </div>
          </div>
          <div className="text-[42px] font-light tracking-tight text-white tabular-nums leading-none shrink-0">
            {formatCityTimeFromUtc10(0)}
          </div>
        </div>

        <div className="py-3.5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[12.5px] text-white/45">Сегодня, −1 ч · UTC+9</div>
            <div className="text-[21px] font-normal text-white leading-snug">Пентхаус Игоря</div>
            <div className="text-[12px] text-white/45 mt-0.5 truncate">
              Шампанское и Birkin под ёлкой
            </div>
          </div>
          <div className="text-[42px] font-light tracking-tight text-white tabular-nums leading-none shrink-0">
            {formatCityTimeFromUtc10(-1)}
          </div>
        </div>

        <div className="py-3.5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[12.5px] text-white/45">Сегодня, −2 ч · UTC+8</div>
            <div className="text-[21px] font-normal text-white leading-snug">Северный лес</div>
            <div className="text-[12px] text-white/45 mt-0.5 truncate">
              Kai Angel и madk1d у чёрной ёлки
            </div>
          </div>
          <div className="text-[42px] font-light tracking-tight text-white tabular-nums leading-none shrink-0">
            {formatCityTimeFromUtc10(-2)}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
