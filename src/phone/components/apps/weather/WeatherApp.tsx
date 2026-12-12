import React, { useState, useEffect, useRef } from 'react';
import {
  ChevronLeft,
  X,
  Sparkles,
  Wind,
  Droplets,
  Eye,
  Calendar,
  Clock,
} from 'lucide-react';
import { vibrate, playTapSound, playGlitchSound } from '../../../utils/haptics';
import { HOURLY_FORECAST, TEN_DAY_FORECAST } from './weatherData';
import { WeatherBlizzardCanvas } from './WeatherBlizzardCanvas';

interface WeatherAppProps {
  onBack: () => void;
}

export const WeatherApp: React.FC<WeatherAppProps> = ({ onBack }) => {
  const [isBlizzardActive, setIsBlizzardActive] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const blizzardStartTimeRef = useRef<number | null>(null);
  const blizzardTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stopBlizzard = () => {
    if (blizzardTimerRef.current !== null) {
      clearTimeout(blizzardTimerRef.current);
      blizzardTimerRef.current = null;
    }
    blizzardStartTimeRef.current = null;
    setIsBlizzardActive(false);
  };

  const handleClose = () => {
    stopBlizzard();
    setIsClosing(true);
    onBack();
  };

  const handleTriggerBlizzard = () => {
    if (isBlizzardActive || isClosing) return;
    setIsBlizzardActive(true);
    blizzardStartTimeRef.current = performance.now();

    vibrate([50, 100, 50, 100]);
    playGlitchSound();

    if (blizzardTimerRef.current !== null) {
      clearTimeout(blizzardTimerRef.current);
    }
    blizzardTimerRef.current = setTimeout(() => {
      setIsBlizzardActive(false);
      blizzardStartTimeRef.current = null;
      blizzardTimerRef.current = null;
    }, 4500);
  };

  useEffect(() => {
    return () => {
      if (blizzardTimerRef.current !== null) {
        clearTimeout(blizzardTimerRef.current);
        blizzardTimerRef.current = null;
      }
      blizzardStartTimeRef.current = null;
    };
  }, []);

  return (
    <div
      className="relative w-full h-full flex flex-col bg-gradient-to-b from-[#101b33] via-[#0b1324] to-[#040810] text-white select-none z-30 overflow-hidden isolate font-sans"
      style={{ contain: 'layout paint' }}
    >
      {!isClosing && <WeatherBlizzardCanvas blizzardStartTimeRef={blizzardStartTimeRef} />}

      <div className="relative flex items-center justify-between px-4 pt-3 pb-2.5 bg-black/40 backdrop-blur-xl border-b border-white/10 z-20">
        <button
          type="button"
          onClick={() => {
            vibrate(15);
            playTapSound(400, 0.04);
            handleClose();
          }}
          className="flex items-center gap-1 text-sky-400 hover:text-sky-300 active:opacity-60 transition-all -ml-1 py-1 px-1.5 rounded-lg"
          aria-label="Назад"
        >
          <ChevronLeft className="w-6 h-6 stroke-[2.4]" />
          <span className="text-base font-normal">Назад</span>
        </button>

        <span className="text-base font-semibold text-white tracking-tight">Погода</span>

        <button
          type="button"
          onClick={() => {
            vibrate(20);
            playTapSound(420, 0.04);
            handleClose();
          }}
          className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 active:scale-90 flex items-center justify-center backdrop-blur-md border border-white/15 text-white/80 transition-all"
          aria-label="Закрыть погоду"
        >
          <X className="w-4 h-4 stroke-[2.4]" />
        </button>
      </div>

      <div className="relative flex-1 overflow-y-auto px-4 pt-4 pb-8 space-y-5 overscroll-contain touch-pan-y z-20">
        <div className="text-center pt-2 pb-1 space-y-1">
          <div className="flex items-center justify-center gap-1.5 text-lg font-bold tracking-tight text-white">
            <span>Новогодняя Ночь 2027</span>
            <span>❄️</span>
          </div>
          <div className="text-xs text-sky-200/70 font-medium">Пентхаус Игоря / Северный лес</div>

          <div className="py-2">
            <div className="text-7xl font-extralight tracking-tighter text-white">-20°</div>
            <div className="text-sm font-medium text-sky-100/90 mt-1">Мороз и снегопад</div>
            <div className="text-xs text-white/60 font-medium mt-0.5">Макс.: -17°, мин.: -24°</div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleTriggerBlizzard}
          disabled={isBlizzardActive}
          aria-label="Запустить новогоднюю метель"
          className={`w-full relative overflow-hidden py-3 px-4 rounded-2xl flex items-center justify-between border transition-all duration-300 backdrop-blur-xl shadow-lg active:scale-[0.98] ${
            isBlizzardActive
              ? 'bg-gradient-to-r from-cyan-500/30 via-sky-500/35 to-blue-600/30 border-cyan-300/60 shadow-[0_0_25px_rgba(56,189,248,0.35)] cursor-default'
              : 'bg-white/[0.08] hover:bg-white/[0.14] border-white/20 hover:border-sky-300/40 cursor-pointer'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all ${
                isBlizzardActive ? 'bg-sky-400/30 text-cyan-200' : 'bg-white/10 text-sky-300'
              }`}
            >
              <Sparkles
                className={`w-4 h-4 ${isBlizzardActive ? 'animate-spin' : ''}`}
                style={{ animationDuration: '3s' }}
              />
            </div>
            <div className="text-left">
              <div className="text-xs font-semibold text-white tracking-tight flex items-center gap-1.5">
                <span>{isBlizzardActive ? 'Бушует снежная буря!' : 'Запустить метель'}</span>
                <span className="text-xs">❄️</span>
              </div>
              <div className="text-[10px] text-sky-200/70 font-medium">
                {isBlizzardActive ? 'Новогодний вихрь в пентхаусе' : 'Спиральный вихрь • 4.5 сек'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {isBlizzardActive ? (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-400/20 text-cyan-200 border border-cyan-300/40 animate-pulse">
                АКТИВНО
              </span>
            ) : (
              <div className="flex items-center gap-1 text-sky-300 text-xs font-semibold bg-white/[0.06] py-1 px-2.5 rounded-xl border border-white/10">
                <span>Вьюга</span>
                <Wind className="w-3.5 h-3.5" />
              </div>
            )}
          </div>
        </button>

        <div className="bg-white/[0.08] backdrop-blur-2xl rounded-2xl p-3.5 border border-white/15 shadow-xl space-y-2">
          <div className="flex items-center gap-1.5 text-xs text-sky-200/80 font-semibold uppercase tracking-wider px-1">
            <Clock className="w-3.5 h-3.5" />
            <span>Почасовой прогноз</span>
          </div>

          <div
            className="flex items-stretch gap-2.5 overflow-x-auto py-2 px-1 touch-pan-x touch-pan-y"
            style={{ touchAction: 'pan-x pan-y' }}
          >
            {HOURLY_FORECAST.map((item, idx) => (
              <div
                key={idx}
                className={`shrink-0 flex flex-col items-center justify-between py-2.5 rounded-xl transition-all ${
                  item.note ? 'min-w-[96px] px-2.5' : 'min-w-[60px] px-2'
                } ${
                  item.highlight
                    ? 'bg-gradient-to-b from-sky-400/25 to-blue-600/30 border border-sky-300/40 shadow-md'
                    : 'bg-black/20'
                }`}
              >
                <span className="text-[11px] font-medium text-white/70 whitespace-nowrap">
                  {item.time}
                </span>
                <span className="text-xl my-1.5 filter drop-shadow">{item.icon}</span>
                <span className="text-sm font-semibold text-white">{item.temp}</span>
                {item.note && (
                  <span className="text-[9.5px] leading-tight text-amber-300 font-bold whitespace-nowrap mt-1 text-center">
                    {item.note}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white/[0.08] backdrop-blur-2xl rounded-2xl p-4 border border-white/15 shadow-xl space-y-3">
          <div className="flex items-center gap-1.5 text-xs text-sky-200/80 font-semibold uppercase tracking-wider">
            <Calendar className="w-3.5 h-3.5" />
            <span>Прогноз на 10 дней</span>
          </div>

          <div className="divide-y divide-white/[0.08]">
            {TEN_DAY_FORECAST.map((row, idx) => (
              <div key={idx} className="flex items-center justify-between py-2 text-xs font-medium">
                <span className="w-16 text-white/80">{row.day}</span>
                <span className="text-base w-8 text-center">{row.icon}</span>
                <span className="text-white/50 w-7 text-right font-mono">{row.min}°</span>

                <div className="flex-1 mx-3 h-1.5 bg-black/40 rounded-full relative overflow-hidden">
                  <div
                    className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-cyan-400 via-sky-400 to-amber-300"
                    style={{
                      left: `${row.currentMinOffset}%`,
                      right: `${100 - row.currentMaxOffset}%`,
                    }}
                  />
                  {idx === 0 && (
                    <div
                      className="absolute top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-white shadow border border-black/40"
                      style={{ left: `${(row.currentMinOffset + row.currentMaxOffset) / 2}%` }}
                    />
                  )}
                </div>

                <span className="text-white font-mono w-7 text-left font-semibold">{row.max}°</span>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 pb-8">
          <div className="bg-white/[0.08] backdrop-blur-2xl rounded-2xl p-3.5 border border-white/15 shadow-lg flex flex-col justify-between">
            <div className="flex items-center gap-1.5 text-xs text-white/50 uppercase font-semibold">
              <Droplets className="w-3.5 h-3.5 text-sky-400" />
              <span>Влажность</span>
            </div>
            <div className="my-2">
              <div className="text-2xl font-bold text-white tracking-tight">88%</div>
              <div className="text-[11px] text-white/60 mt-1 leading-tight">
                Точка росы -22° прямо сейчас.
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-amber-500/20 via-yellow-500/10 to-white/[0.08] backdrop-blur-2xl rounded-2xl p-3.5 border border-amber-400/30 shadow-lg flex flex-col justify-between">
            <div className="flex items-center gap-1.5 text-xs text-amber-300 uppercase font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Вероятность чуда</span>
            </div>
            <div className="my-2">
              <div className="text-2xl font-extrabold text-amber-300 tracking-tight flex items-center gap-1">
                <span>100%</span>
                <span className="text-lg">✨</span>
              </div>
              <div className="text-[11px] text-amber-100/80 mt-1 leading-tight font-medium">
                Аномально высокий уровень волшебства!
              </div>
            </div>
          </div>

          <div className="bg-white/[0.08] backdrop-blur-2xl rounded-2xl p-3.5 border border-white/15 shadow-lg flex flex-col justify-between">
            <div className="flex items-center gap-1.5 text-xs text-white/50 uppercase font-semibold">
              <Eye className="w-3.5 h-3.5 text-sky-400" />
              <span>Видимость</span>
            </div>
            <div className="my-2">
              <div className="text-2xl font-bold text-white tracking-tight">6 км</div>
              <div className="text-[11px] text-white/60 mt-1 leading-tight">
                Праздничная снежная метель.
              </div>
            </div>
          </div>

          <div className="bg-white/[0.08] backdrop-blur-2xl rounded-2xl p-3.5 border border-white/15 shadow-lg flex flex-col justify-between">
            <div className="flex items-center gap-1.5 text-xs text-white/50 uppercase font-semibold">
              <Wind className="w-3.5 h-3.5 text-sky-400" />
              <span>Ветер</span>
            </div>
            <div className="my-2">
              <div className="text-2xl font-bold text-white tracking-tight">4 м/с</div>
              <div className="text-[11px] text-white/60 mt-1 leading-tight">
                С-З • Свежий северный бриз и зимняя метель.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WeatherApp;
