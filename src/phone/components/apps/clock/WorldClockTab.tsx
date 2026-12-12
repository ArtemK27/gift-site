import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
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
    const ss = String(d.getUTCSeconds()).padStart(2, '0');
    return `${hh}:${mm}:${ss}`;
  };

  return (
    <motion.div
      key="world-tab"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.18 }}
      className="space-y-4 pb-12"
    >
      <div className="pt-1 flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">Мировые часы</h1>
          <p className="text-xs text-white/50 mt-0.5">Синхронизация: часовой пояс UTC+10 (МСК+7)</p>
        </div>
        <span className="text-sm font-mono font-bold text-[#ff9f0a]">{utc10Snap.hms}</span>
      </div>

      {utc10Snap.isNewYearReached ? (
        <div
          data-testid="clock-2027-elapsed-banner"
          className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-950/60 via-[#15201c] to-amber-950/50 border border-emerald-400/35 shadow-lg flex items-center justify-between gap-2"
        >
          <div className="text-xs font-semibold text-emerald-100">
            🎉 Мы в 2027 году уже:{' '}
            <span className="font-mono font-extrabold text-amber-300 text-sm ml-1">
              {utc10Snap.elapsedIn2027Hms}
            </span>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 shrink-0">
            UTC+10
          </span>
        </div>
      ) : (
        <div className="relative overflow-hidden bg-gradient-to-br from-[#1c1c1e] via-[#241a10] to-[#140a05] rounded-2xl p-4 border border-[#ff9f0a]/30 shadow-xl">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#ff9f0a] uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-[#ff9f0a]" />
              <span>Обратный отсчёт до 2027 (UTC+10)</span>
            </div>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-[#ff9f0a]/20 text-[#ff9f0a] border border-[#ff9f0a]/30">
              LIVE
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2 text-center py-2">
            <div className="bg-black/50 rounded-xl py-2 px-1 border border-white/5">
              <div className="text-2xl font-mono font-extrabold text-white">{days}</div>
              <div className="text-[10px] text-white/50 uppercase tracking-wider mt-0.5">Дней</div>
            </div>
            <div className="bg-black/50 rounded-xl py-2 px-1 border border-white/5">
              <div className="text-2xl font-mono font-extrabold text-[#ffd60a]">
                {String(hours).padStart(2, '0')}
              </div>
              <div className="text-[10px] text-white/50 uppercase tracking-wider mt-0.5">Часов</div>
            </div>
            <div className="bg-black/50 rounded-xl py-2 px-1 border border-white/5">
              <div className="text-2xl font-mono font-extrabold text-[#ffd60a]">
                {String(minutes).padStart(2, '0')}
              </div>
              <div className="text-[10px] text-white/50 uppercase tracking-wider mt-0.5">Минут</div>
            </div>
            <div className="bg-black/50 rounded-xl py-2 px-1 border border-[#ff9f0a]/40 shadow-inner">
              <div className="text-2xl font-mono font-extrabold text-[#ff9f0a]">
                {String(seconds).padStart(2, '0')}
              </div>
              <div className="text-[10px] text-[#ff9f0a]/80 uppercase tracking-wider mt-0.5 font-semibold">
                Секунд
              </div>
            </div>
          </div>

          <div className="mt-2 pt-2 border-t border-white/10 flex items-center justify-between text-xs text-white/60">
            <span>Пояс: UTC+10 (МСК+7)</span>
            <button
              type="button"
              onClick={onTriggerCelebration}
              className="text-[#ff9f0a] hover:text-[#ffb340] active:scale-95 font-semibold transition-all flex items-center gap-1"
            >
              <span>Салют 🎆</span>
            </button>
          </div>
        </div>
      )}

      <div className="space-y-2.5">
        <div className="bg-[#1c1c1e] rounded-2xl p-4 border border-[#ff9f0a]/30 shadow-md">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-xs text-[#ff9f0a]">Сегодня, UTC+10 (МСК+7)</div>
              <div className="text-lg font-bold text-white">Новогодняя ночь</div>
            </div>
            <div className="text-3xl font-light font-mono text-white">
              {formatCityTimeFromUtc10(0)}
            </div>
          </div>
          <div className="mt-2 pt-2 border-t border-white/[0.08] flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
            <span>🎄</span>
            {utc10Snap.isNewYearReached ? (
              <span>Мы в 2027 году уже: {utc10Snap.elapsedIn2027Hms}</span>
            ) : (
              <span>
                До 2027 года: {days} дн. {utc10Snap.countdown.hmsFormatted}
              </span>
            )}
          </div>
        </div>

        <div className="bg-[#1c1c1e] rounded-2xl p-4 border border-white/10 shadow-md">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-xs text-white/45">Сегодня, -1 ч. (VIP-лаунж, UTC+9)</div>
              <div className="text-lg font-bold text-white">Пентхаус Игоря</div>
            </div>
            <div className="text-3xl font-light font-mono text-white">
              {formatCityTimeFromUtc10(-1)}
            </div>
          </div>
          <div className="mt-2 pt-2 border-t border-white/[0.08] flex items-center gap-1.5 text-xs text-amber-300 font-medium">
            <span>🥂</span>
            <span>Шампанское и Birkin под ёлкой 🥂</span>
          </div>
        </div>

        <div className="bg-[#1c1c1e] rounded-2xl p-4 border border-white/10 shadow-md">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-xs text-white/45">Сегодня, -2 ч. (Dark Forest, UTC+8)</div>
              <div className="text-lg font-bold text-white">Северный лес</div>
            </div>
            <div className="text-3xl font-light font-mono text-white">
              {formatCityTimeFromUtc10(-2)}
            </div>
          </div>
          <div className="mt-2 pt-2 border-t border-white/[0.08] flex items-center gap-1.5 text-xs text-cyan-300 font-medium">
            <span>🦇</span>
            <span>Kai Angel и madk1d у чёрной ёлки ❄️</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
