import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Bell } from 'lucide-react';
import { vibrate, playTapSound } from '../../../utils/haptics';

const INITIAL_ALARMS = [
  {
    id: 'ny-alarm',
    time: '00:00',
    label: 'Новый Год 2027 ✨ (Бой курантов + Салют)',
    ringtone: 'VIPERR — Heavy Metal New Year',
    enabled: true,
    highlight: true,
  },
  {
    id: 'prep-alarm',
    time: '23:50',
    label: 'Открыть шампанское в пентхаусе Сану 🍷',
    ringtone: 'Звон хрусталя и салют',
    enabled: true,
    highlight: false,
  },
  {
    id: 'dumplings-alarm',
    time: '23:55',
    label: 'Снять хунтуни Чу Ваньнина с огня 🥟',
    ringtone: 'Тяньвэнь Перезвон',
    enabled: false,
    highlight: false,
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
      transition={{ duration: 0.18 }}
      className="space-y-4 pb-12"
    >
      <div className="pt-1">
        <h1 className="text-3xl font-extrabold tracking-tight text-white">Будильник</h1>
        <p className="text-xs text-white/50 mt-0.5">Специальные праздничные тайминги</p>
      </div>

      <div className="space-y-2.5">
        {alarms.map((al) => (
          <div
            key={al.id}
            className={`rounded-2xl p-4 border transition-all ${
              al.highlight
                ? 'bg-gradient-to-r from-[#1c1c1e] to-[#251a0e] border-[#ff9f0a]/40 shadow-lg'
                : 'bg-[#1c1c1e] border-white/10'
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <div
                  className={`text-4xl font-light font-mono tracking-tight ${
                    al.enabled ? 'text-white' : 'text-white/40'
                  }`}
                >
                  {al.time}
                </div>
                <div
                  className={`text-sm font-medium mt-1 ${
                    al.enabled ? 'text-zinc-200' : 'text-zinc-500'
                  }`}
                >
                  {al.label}
                </div>
                <div className="text-xs text-white/40 mt-0.5 flex items-center gap-1">
                  <Bell className="w-3 h-3 text-[#ff9f0a]" />
                  <span>Рингтон: {al.ringtone}</span>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={al.enabled}
                onClick={() => toggleAlarm(al.id)}
                className={`w-12 h-7 rounded-full p-0.5 transition-colors duration-200 ease-in-out focus:outline-none shrink-0 ${
                  al.enabled ? 'bg-[#34c759]' : 'bg-[#39393d]'
                }`}
              >
                <motion.div
                  className="w-6 h-6 rounded-full bg-white shadow-md"
                  animate={{ x: al.enabled ? 20 : 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
              </button>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
};
