import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { vibrate, playTapSound } from '../../../utils/haptics';

function formatStopwatch(ms: number): string {
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  const hundredths = Math.floor((ms % 1000) / 10);
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')},${String(
    hundredths
  ).padStart(2, '0')}`;
}

export const StopwatchTab: React.FC = () => {
  const [running, setRunning] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [laps, setLaps] = useState<number[]>([]);
  const rafRef = useRef<number | null>(null);
  const lastTimestampRef = useRef<number>(0);

  useEffect(() => {
    if (!running) {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      return;
    }

    lastTimestampRef.current = performance.now();
    const update = (now: number) => {
      const delta = now - lastTimestampRef.current;
      lastTimestampRef.current = now;
      setElapsedMs((prev) => prev + delta);
      rafRef.current = requestAnimationFrame(update);
    };
    rafRef.current = requestAnimationFrame(update);

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [running]);

  const handleStartStop = () => {
    vibrate(25);
    playTapSound(running ? 380 : 620, 0.05);
    setRunning((r) => !r);
  };

  const handleLapOrReset = () => {
    vibrate(20);
    playTapSound(480, 0.04);
    if (running) {
      setLaps((prev) => [elapsedMs, ...prev]);
    } else {
      setElapsedMs(0);
      setLaps([]);
    }
  };

  return (
    <motion.div
      key="stopwatch-tab"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.16 }}
      className="space-y-6 pb-10"
    >
      <div className="pt-1">
        <h1 className="text-[30px] font-bold tracking-[-0.025em] text-white leading-tight">
          Секундомер
        </h1>
      </div>

      <div className="py-10 flex items-center justify-center">
        <span className="text-[64px] font-thin tracking-tighter text-white tabular-nums leading-none">
          {formatStopwatch(elapsedMs)}
        </span>
      </div>

      {/* Native iOS Stopwatch Dual Circular Controls */}
      <div className="flex items-center justify-between px-4">
        <button
          type="button"
          onClick={handleLapOrReset}
          disabled={elapsedMs === 0 && !running}
          className={`w-[78px] h-[78px] rounded-full flex items-center justify-center text-[15px] font-normal transition-transform active:scale-95 ${
            elapsedMs > 0 || running
              ? 'bg-[#333336] text-white cursor-pointer'
              : 'bg-[#1c1c1e] text-white/30 cursor-not-allowed'
          }`}
        >
          {running ? 'Круг' : 'Сброс'}
        </button>

        <button
          type="button"
          onClick={handleStartStop}
          className={`w-[78px] h-[78px] rounded-full flex items-center justify-center text-[15px] font-medium transition-transform active:scale-95 cursor-pointer ${
            running
              ? 'bg-[#340e0b] text-[#ff453a]'
              : 'bg-[#0b2a14] text-[#30d158]'
          }`}
        >
          {running ? 'Стоп' : 'Старт'}
        </button>
      </div>

      {laps.length > 0 && (
        <div className="border-t border-white/[0.12] divide-y divide-white/[0.1] max-h-48 overflow-y-auto">
          {laps.map((lapTime, idx) => (
            <div key={idx} className="flex items-center justify-between py-2.5 text-[15px]">
              <span className="text-white/75">Круг {laps.length - idx}</span>
              <span className="text-white tabular-nums">{formatStopwatch(lapTime)}</span>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
};
