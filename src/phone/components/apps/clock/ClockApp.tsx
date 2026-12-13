import React, { useState, useEffect, useCallback } from 'react';
import { AnimatePresence } from 'framer-motion';
import { ChevronLeft, Globe, AlarmClock, Timer, Hourglass } from 'lucide-react';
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
  { id: 'world' as const, label: 'Мировые', icon: Globe },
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
      {/* Clean iOS Clock Navigation Header */}
      <header className="shrink-0 flex items-center justify-between px-4 h-[46px] bg-black/90 backdrop-blur-xl border-b border-white/[0.08] z-20">
        <button
          type="button"
          onClick={() => {
            vibrate(15);
            playTapSound(400, 0.04);
            onBack();
          }}
          className="flex items-center gap-0.5 text-[#ff9f0a] active:opacity-55 transition-opacity -ml-1.5 py-1 pr-2 cursor-pointer"
          aria-label="Назад"
        >
          <ChevronLeft className="w-5 h-5 stroke-[2.3]" />
          <span className="text-[15px] font-normal">Домой</span>
        </button>

        <span className="text-[15px] font-semibold text-white tracking-tight">Часы</span>

        <span className="w-[62px]" aria-hidden="true" />
      </header>

      <div className="flex-1 min-h-0 overflow-y-auto px-4 pt-3 pb-6 overscroll-contain touch-pan-y">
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

      {/* Authentic iOS Tab Bar */}
      <nav className="shrink-0 flex items-center justify-around pt-2 px-2 pb-6 bg-black/92 backdrop-blur-2xl border-t border-white/[0.08] z-20">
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
              className={`flex flex-col items-center gap-0.5 py-1 px-2.5 transition-colors cursor-pointer ${
                isActive ? 'text-[#ff9f0a]' : 'text-white/45 hover:text-white/75'
              }`}
            >
              <IconComp className="w-5 h-5 stroke-[1.9]" />
              <span className="text-[10px] font-medium tracking-tight">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};

export default ClockApp;
