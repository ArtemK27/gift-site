import React, { useState, useEffect, useCallback } from 'react';
import { AnimatePresence } from 'framer-motion';
import { ChevronLeft, X, Globe, AlarmClock, Timer, Hourglass } from 'lucide-react';
import confetti from 'canvas-confetti';
import { vibrate, playTapSound, playUnlockSound } from '../../../utils/haptics';
import { getUtc10TimeSnapshot } from '../../../utils/timeZoneUtils';
import { WorldClockTab } from './WorldClockTab';
import { AlarmsTab } from './AlarmsTab';
import { StopwatchTab } from './StopwatchTab';
import { CountdownTimerTab } from './CountdownTimerTab';

interface ClockAppProps {
  onBack: () => void;
}

type ClockTab = 'world' | 'alarm' | 'stopwatch' | 'timer';

const CLOCK_TABS = [
  { id: 'world' as const, label: 'Мировые часы', icon: Globe },
  { id: 'alarm' as const, label: 'Будильник', icon: AlarmClock },
  { id: 'stopwatch' as const, label: 'Секундомер', icon: Timer },
  { id: 'timer' as const, label: 'Таймер', icon: Hourglass },
];

export const ClockApp: React.FC<ClockAppProps> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState<ClockTab>('world');
  const [currentTime, setCurrentTime] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const utc10Snap = getUtc10TimeSnapshot(currentTime);

  const triggerCelebration = useCallback(() => {
    vibrate([40, 80, 140]);
    playUnlockSound();
    confetti({
      particleCount: 150,
      spread: 90,
      origin: { y: 0.6 },
      colors: ['#ff9f0a', '#ff453a', '#00f5ff', '#ffffff', '#ffd60a'],
    });
  }, []);

  return (
    <div className="relative w-full h-full flex flex-col bg-[#000000] text-white select-none z-30 overflow-hidden font-sans">
      <div className="flex items-center justify-between px-4 pt-3 pb-2.5 bg-black/80 backdrop-blur-xl border-b border-white/10 z-20">
        <button
          type="button"
          onClick={() => {
            vibrate(15);
            playTapSound(400, 0.04);
            onBack();
          }}
          className="flex items-center gap-1 text-[#ff9f0a] hover:text-[#ffb340] active:opacity-60 transition-all -ml-1 py-1 px-1.5 rounded-lg"
          aria-label="Назад"
        >
          <ChevronLeft className="w-6 h-6 stroke-[2.4]" />
          <span className="text-base font-normal">Назад</span>
        </button>

        <span className="text-base font-semibold text-white tracking-tight">Часы</span>

        <button
          type="button"
          onClick={() => {
            vibrate(20);
            playTapSound(420, 0.04);
            onBack();
          }}
          className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 active:scale-90 flex items-center justify-center backdrop-blur-md border border-white/15 text-white/80 transition-all"
          aria-label="Закрыть часы"
        >
          <X className="w-4 h-4 stroke-[2.4]" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pt-3 pb-6 space-y-4 overscroll-contain touch-pan-y">
        <AnimatePresence mode="wait">
          {activeTab === 'world' && (
            <WorldClockTab
              key="world-tab"
              currentTime={currentTime}
              utc10Snap={utc10Snap}
              onTriggerCelebration={triggerCelebration}
            />
          )}
          {activeTab === 'alarm' && <AlarmsTab key="alarm-tab" />}
          {activeTab === 'stopwatch' && <StopwatchTab key="stopwatch-tab" />}
          {activeTab === 'timer' && (
            <CountdownTimerTab
              key="timer-tab"
              utc10Snap={utc10Snap}
              onTriggerCelebration={triggerCelebration}
            />
          )}
        </AnimatePresence>
      </div>

      <div className="flex items-center justify-around pt-2 px-3 pb-6 bg-black/90 backdrop-blur-2xl border-t border-white/10 z-20">
        {CLOCK_TABS.map((tab) => {
          const IconComp = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                vibrate(10);
                playTapSound(isActive ? 420 : 500, 0.03);
                setActiveTab(tab.id);
              }}
              className={`flex flex-col items-center gap-0.5 py-1 px-3 rounded-lg transition-colors ${
                isActive ? 'text-[#ff9f0a]' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <IconComp className="w-5 h-5 stroke-[2]" />
              <span className="text-[10px] font-medium tracking-tight">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default ClockApp;
