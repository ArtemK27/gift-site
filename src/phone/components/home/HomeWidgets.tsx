import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar, CloudSnow, Lock } from 'lucide-react';
import { AppId } from '../../types';
import { vibrate, playTapSound } from '../../utils/haptics';
import { useSettings } from '../../context/SettingsContext';
import { getUtc10TimeSnapshot } from '../../utils/timeZoneUtils';
import { FrogClickerWidget } from './FrogClickerWidget';

interface WidgetsProps {
  onOpenApp?: (appId: AppId) => void;
}

/**
 * Page 0 Widgets (Native iOS 18 Dark Frosted Glass — zero outer border clutter):
 * 1. New Year 2027 (UTC+10 / MSK+7)
 * 2. VIP Safe Cipher Status (???? -> 2427)
 */
export const Page0Widgets: React.FC<WidgetsProps> = ({ onOpenApp }) => {
  const [snapshot, setSnapshot] = useState(() => getUtc10TimeSnapshot());
  const { cipherCode } = useSettings();

  useEffect(() => {
    const timer = setInterval(() => {
      setSnapshot(getUtc10TimeSnapshot());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleWidgetClick = (target: AppId) => {
    vibrate(20);
    playTapSound(480, 0.04);
    if (onOpenApp && target) {
      onOpenApp(target);
    }
  };

  return (
    <div className="grid grid-cols-2 gap-3.5 pt-1">
      {/* Widget 1: Calendar / 2027 Counter */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35 }}
        whileTap={{ scale: 0.97 }}
        onClick={() => handleWidgetClick('clock')}
        className="h-[148px] rounded-[24px] bg-[#1c1c1e]/75 hover:bg-[#242428]/80 backdrop-blur-2xl p-3.5 flex flex-col justify-between shadow-[0_10px_28px_rgba(0,0,0,0.38)] relative overflow-hidden cursor-pointer transition-colors"
      >
        <div className="flex items-center justify-between gap-1 min-w-0">
          <span className="text-[11px] font-semibold text-[#ff453a] flex items-center gap-1 whitespace-nowrap">
            <Calendar className="w-3 h-3 shrink-0" />
            <span>UTC+10</span>
          </span>
          <span className="text-[11px] text-white/40 whitespace-nowrap">
            {snapshot.isNewYearReached ? '1 янв' : snapshot.dateShort}
          </span>
        </div>

        <div className="min-w-0">
          <div className="text-[28px] font-bold tracking-[-0.03em] text-white leading-none tabular-nums">
            2027
          </div>
          {snapshot.isNewYearReached ? (
            <div
              data-testid="widget-2027-elapsed"
              className="text-[11.5px] text-white/65 mt-1.5 leading-snug"
            >
              В 2027 уже
              <span className="font-semibold text-white block mt-0.5 text-[12px] tabular-nums">
                {snapshot.elapsedIn2027Hms}
              </span>
            </div>
          ) : (
            <div
              data-testid="widget-2027-elapsed"
              className="text-[11.5px] text-white/65 mt-1.5 leading-snug"
            >
              До Нового года
              <span className="font-semibold text-white block mt-0.5 text-[12px] tabular-nums">
                {snapshot.countdown.days}д {snapshot.countdown.hmsFormatted}
              </span>
            </div>
          )}
        </div>

        <div className="pt-1.5 border-t border-white/[0.08] text-[11px] text-white/45 truncate">
          {snapshot.isNewYearReached ? 'С Новым годом' : 'МСК+7 · Куранты'}
        </div>
      </motion.div>

      {/* Widget 2: VIP Safe Cipher Status */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, delay: 0.04 }}
        whileTap={{ scale: 0.97 }}
        onClick={() => handleWidgetClick('safe')}
        className="h-[148px] rounded-[24px] bg-[#1c1c1e]/75 hover:bg-[#242428]/80 backdrop-blur-2xl p-3.5 flex flex-col justify-between shadow-[0_10px_28px_rgba(0,0,0,0.38)] relative overflow-hidden cursor-pointer transition-colors"
      >
        <div className="flex items-center justify-between gap-1 min-w-0">
          <span className="text-[11px] font-semibold text-[#ffd60a] flex items-center gap-1 whitespace-nowrap">
            <Lock className="w-3 h-3 shrink-0" />
            <span>VIP Сейф</span>
          </span>
        </div>

        <div className="min-w-0">
          <div className="text-[15px] font-semibold text-white tracking-tight leading-snug">
            Код доступа
          </div>
          <div className="text-[11.5px] text-white/50 mt-0.5 truncate">
            ПодвалГрам и Сапёр
          </div>
        </div>

        <div className="flex items-center justify-between gap-1 pt-1.5 border-t border-white/[0.08] text-[11.5px]">
          <span className="text-white/45">Шифр</span>
          <span
            className="font-semibold tracking-[0.14em] text-[#ffd60a] tabular-nums"
            data-testid="widget-cipher-status"
          >
            {cipherCode}
          </span>
        </div>
      </motion.div>
    </div>
  );
};

/**
 * Page 1 Widgets:
 * 1. FrogClickerWidget ("Жаба удачи")
 * 2. Weather Widget (-20°)
 */
export const Page1Widgets: React.FC<WidgetsProps> = ({ onOpenApp }) => {
  const handleWidgetClick = (target: AppId) => {
    vibrate(20);
    playTapSound(480, 0.04);
    if (onOpenApp && target) {
      onOpenApp(target);
    }
  };

  return (
    <div className="grid grid-cols-2 gap-3.5 pt-1">
      <FrogClickerWidget />

      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, delay: 0.04 }}
        whileTap={{ scale: 0.97 }}
        onClick={() => handleWidgetClick('weather')}
        className="h-[148px] rounded-[24px] bg-gradient-to-b from-[#1a2f52]/85 to-[#101c33]/85 hover:brightness-110 backdrop-blur-2xl p-3.5 flex flex-col justify-between shadow-[0_10px_28px_rgba(0,0,0,0.38)] relative overflow-hidden cursor-pointer transition-all"
      >
        <div className="flex items-center justify-between gap-1 min-w-0">
          <span className="text-[12px] font-semibold text-white/90 truncate">Пентхаус</span>
          <CloudSnow className="w-4 h-4 text-sky-300 shrink-0" />
        </div>

        <div className="min-w-0">
          <div className="text-[36px] font-light tracking-tight text-white leading-none tabular-nums">
            -20°
          </div>
          <div className="text-[12px] text-white/75 mt-1 truncate">Снегопад</div>
        </div>

        <div className="flex items-center justify-between gap-1 pt-1.5 border-t border-white/[0.1] text-[11px] text-white/60 tabular-nums">
          <span>М: −17°</span>
          <span>м: −24°</span>
        </div>
      </motion.div>
    </div>
  );
};

export const HomeWidgets = Page0Widgets;
