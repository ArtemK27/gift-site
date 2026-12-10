import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { vibrate, playTapSound } from '../../../utils/haptics';

function formatStopwatch(ms: number): string {
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  const hundredths = Math.floor((ms % 1000) / 10);
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${String(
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
      transition={{ duration: 0.18 }}
      className="space-y-6 pb-12"
    >
      <div className="pt-1">
        <h1 className="text-3xl font-extrabold tracking-tight text-white">Секундомер</h1>
      </div>

      <div className="py-8 flex items-center justify-center">
        <span className="text-6xl font-light font-mono tracking-tighter text-white select-all">
          {formatStopwatch(elapsedMs)}
        </span>
      </div>

      <div className="flex items-center justify-between px-6">
        <button
          type="button"
          onClick={handleLapOrReset}
          disabled={elapsedMs === 0 && !running}
          className={`w-20 h-20 rounded-full flex items-center justify-center text-sm font-medium transition-all active:scale-95 border-2 border-black ${
            elapsedMs > 0 || running
              ? 'bg-[#333333] text-white hover:bg-[#3d3d3d]'
              : 'bg-[#1c1c1e] text-white/30 cursor-not-allowed'
          }`}
        >
          {running ? 'Круг' : 'Сброс'}
        </button>

        <button
          type="button"
          onClick={handleStartStop}
          className={`w-20 h-20 rounded-full flex items-center justify-center text-sm font-bold transition-all active:scale-95 border-2 ${
            running
              ? 'bg-[#3a1a1a] text-[#ff453a] border-[#ff453a]/40 hover:bg-[#481c1c]'
              : 'bg-[#1c3a27] text-[#34c759] border-[#34c759]/40 hover:bg-[#20452d]'
          }`}
        >
          {running ? 'Стоп' : 'Старт'}
        </button>
      </div>

      {laps.length > 0 && (
        <div className="bg-[#1c1c1e] rounded-2xl border border-white/10 overflow-hidden divide-y divide-white/[0.08] max-h-48 overflow-y-auto">
          {laps.map((lapTime, idx) => (
            <div key={idx} className="flex items-center justify-between px-4 py-2.5 text-sm">
              <span className="text-white/60">Круг {laps.length - idx}</span>
              <span className="font-mono text-white font-medium">{formatStopwatch(lapTime)}</span>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
};
