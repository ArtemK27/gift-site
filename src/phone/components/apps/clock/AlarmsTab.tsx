import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { vibrate, playTapSound } from '../../../utils/haptics';

const INITIAL_ALARMS = [
  {
    id: 'ny-alarm',
    time: '00:00',
    label: 'Новый год 2027 · Куранты и салют',
    ringtone: 'Kai Angel — are you happy?',
    enabled: true,
  },
  {
    id: 'prep-alarm',
    time: '23:50',
    label: 'Открыть шампанское в пентхаусе',
    ringtone: 'Звон хрусталя',
    enabled: true,
  },
  {
    id: 'birkin-alarm',
    time: '23:55',
    label: 'Встретить курьера с Birkin из Парижа',
    ringtone: 'madk1d — TV',
    enabled: false,
  },
];

export const AlarmsTab: React.FC = () => {
  const [alarms, setAlarms] = useState(INITIAL_ALARMS);

  const toggleAlarm = (id: string) => {
    vibrate(20);
    playTapSound(500, 0.04);
    setAlarms((prev) => prev.map((al) => (al.id === id ? { ...al, enabled: !al.enabled } : al)));
  };

  return (
    <motion.div
      key="alarm-tab"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.16 }}
      className="space-y-4 pb-10"
    >
      <div className="pt-1">
        <h1 className="text-[30px] font-bold tracking-[-0.025em] text-white leading-tight">
          Будильник
        </h1>
      </div>

      {/* Authentic Apple Clock Hairline Alarm Rows */}
      <div className="divide-y divide-white/[0.12] border-y border-white/[0.12]">
        {alarms.map((al) => (
          <div key={al.id} className="py-3.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div
                className={`text-[46px] font-light tracking-tight tabular-nums leading-none transition-colors ${
                  al.enabled ? 'text-white' : 'text-white/35'
                }`}
              >
                {al.time}
              </div>
              <div
                className={`text-[14px] mt-1 leading-snug transition-colors ${
                  al.enabled ? 'text-white/85' : 'text-white/40'
                }`}
              >
                {al.label}
              </div>
              <div className="text-[12px] text-white/40 mt-0.5 truncate">{al.ringtone}</div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={al.enabled}
              onClick={() => toggleAlarm(al.id)}
              className={`w-[51px] h-[31px] rounded-full p-[2px] transition-colors duration-200 focus:outline-none shrink-0 cursor-pointer ${
                al.enabled ? 'bg-[#34c759]' : 'bg-[#39393d]'
              }`}
            >
              <motion.div
                className="w-[27px] h-[27px] rounded-full bg-white shadow"
                animate={{ x: al.enabled ? 20 : 0 }}
                transition={{ type: 'spring', stiffness: 500, damping: 32 }}
              />
            </button>
          </div>
        ))}
      </div>
    </motion.div>
  );
};
