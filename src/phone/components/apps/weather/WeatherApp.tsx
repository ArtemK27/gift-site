import React, { useState, useEffect, useRef } from 'react';
import {
  ChevronLeft,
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
      className="relative w-full h-full flex flex-col bg-gradient-to-b from-[#132342] via-[#0e1a30] to-[#070d1a] text-white select-none z-30 overflow-hidden isolate font-sans"
      style={{ contain: 'layout paint' }}
    >
      {!isClosing && <WeatherBlizzardCanvas blizzardStartTimeRef={blizzardStartTimeRef} />}

      {/* Seamless Apple Weather Top Bar (single back button, no redundant X) */}
      <header className="relative shrink-0 flex items-center justify-between px-4 h-[46px] bg-transparent z-20">
        <button
          type="button"
          onClick={() => {
            vibrate(15);
            playTapSound(400, 0.04);
            handleClose();
          }}
          className="flex items-center gap-0.5 text-white/90 active:opacity-55 transition-opacity -ml-1.5 py-1 pr-2 cursor-pointer"
          aria-label="Назад"
        >
          <ChevronLeft className="w-5 h-5 stroke-[2.3]" />
          <span className="text-[15px] font-normal">Домой</span>
        </button>

        <span className="text-[14px] font-medium text-white/75 tracking-tight">Погода</span>

        <span className="w-[62px]" aria-hidden="true" />
      </header>

      <div className="relative flex-1 min-h-0 overflow-y-auto px-4 pt-1 pb-12 space-y-3.5 overscroll-contain touch-pan-y z-20">
        {/* Authentic Apple Weather Hero Temperature */}
        <div className="text-center pt-1 pb-3">
          <div className="text-[22px] font-normal tracking-tight text-white">
            Новогодняя ночь
          </div>
          <div className="text-[13px] text-white/60 mt-0.5">Пентхаус Игоря</div>

          <div className="text-[76px] leading-[1.02] font-thin tracking-tighter text-white mt-1 tabular-nums">
            -20°
          </div>
          <div className="text-[15px] font-medium text-white/90 mt-1">Мороз и снегопад</div>
          <div className="text-[14px] text-white/75 font-medium mt-0.5 tabular-nums">
            Макс.: -17°, мин.: -24°
          </div>
        </div>

        {/* Clean Borderless Frosted Action Row — Blizzard */}
        <button
          type="button"
          onClick={handleTriggerBlizzard}
          disabled={isBlizzardActive}
          aria-label="Запустить новогоднюю метель"
          className={`w-full py-3.5 px-4 rounded-[16px] flex items-center justify-between backdrop-blur-2xl transition-colors active:scale-[0.99] ${
            isBlizzardActive
              ? 'bg-sky-400/20 cursor-default'
              : 'bg-white/[0.09] hover:bg-white/[0.13] cursor-pointer'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <Wind className="w-5 h-5 text-sky-300 shrink-0" />
            <div className="text-left min-w-0">
              <div className="text-[14.5px] font-medium text-white leading-tight truncate">
                {isBlizzardActive ? 'Снежная буря бушует…' : 'Запустить новогоднюю метель'}
              </div>
              <div className="text-[12px] text-white/55 mt-0.5 truncate">
                {isBlizzardActive ? 'Спиральный вихрь в пентхаусе' : 'Снежный вихрь · 4,5 сек'}
              </div>
            </div>
          </div>

          <span className="text-[13.5px] font-medium text-sky-300 shrink-0 ml-2">
            {isBlizzardActive ? 'Идёт' : 'Запуск'}
          </span>
        </button>

        {/* Hourly Forecast — Pure Apple Weather Frosted Container (Zero Inner Boxes) */}
        <section className="bg-white/[0.09] backdrop-blur-2xl rounded-[16px] px-4 py-3">
          <div className="flex items-center gap-1.5 text-[11.5px] text-white/55 font-medium pb-2.5 border-b border-white/[0.1]">
            <Clock className="w-3.5 h-3.5" />
            <span>Почасовой прогноз</span>
          </div>

          <div
            className="flex items-start gap-3 overflow-x-auto pt-3 pb-1 touch-pan-x touch-pan-y"
            style={{ touchAction: 'pan-x pan-y' }}
          >
            {HOURLY_FORECAST.map((item, idx) => (
              <div
                key={idx}
                className={`shrink-0 flex flex-col items-center justify-start py-1 px-1.5 ${
                  item.note ? 'min-w-[82px]' : 'min-w-[52px]'
                }`}
              >
                <span
                  className={`text-[12px] font-medium whitespace-nowrap tabular-nums ${
                    item.highlight ? 'text-amber-200 font-semibold' : 'text-white/80'
                  }`}
                >
                  {item.time}
                </span>
                <span className="text-[20px] my-2.5 leading-none">{item.icon}</span>
                <span
                  className={`text-[15px] font-medium tabular-nums leading-none ${
                    item.highlight ? 'text-amber-100 font-semibold' : 'text-white'
                  }`}
                >
                  {item.temp}
                </span>
                {item.note ? (
                  <span className="text-[10px] leading-tight text-amber-200/90 font-medium whitespace-nowrap mt-1.5">
                    {item.note}
                  </span>
                ) : (
                  <span className="h-[18px]" aria-hidden="true" />
                )}
              </div>
            ))}
          </div>
        </section>

        {/* 10-Day Forecast — Hairline Rows Inside Borderless Glass */}
        <section className="bg-white/[0.09] backdrop-blur-2xl rounded-[16px] px-4 py-3">
          <div className="flex items-center gap-1.5 text-[11.5px] text-white/55 font-medium pb-2.5 border-b border-white/[0.1]">
            <Calendar className="w-3.5 h-3.5" />
            <span>Прогноз на 10 дней</span>
          </div>

          <div className="divide-y divide-white/[0.08]">
            {TEN_DAY_FORECAST.map((row, idx) => (
              <div key={idx} className="flex items-center justify-between py-2.5 text-[14px]">
                <span className="w-16 font-medium text-white">{row.day}</span>
                <span className="text-[17px] w-8 text-center">{row.icon}</span>
                <span className="text-white/50 w-8 text-right tabular-nums">{row.min}°</span>

                <div className="flex-1 mx-3 h-1 bg-black/30 rounded-full relative overflow-hidden">
                  <div
                    className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-sky-400 via-cyan-300 to-amber-300"
                    style={{
                      left: `${row.currentMinOffset}%`,
                      right: `${100 - row.currentMaxOffset}%`,
                    }}
                  />
                  {idx === 0 && (
                    <div
                      className="absolute top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-white shadow"
                      style={{ left: `${(row.currentMinOffset + row.currentMaxOffset) / 2}%` }}
                    />
                  )}
                </div>

                <span className="text-white w-8 text-left font-medium tabular-nums">
                  {row.max}°
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* 2x2 Apple Weather Bento Metrics — Zero Borders */}
        <section className="grid grid-cols-2 gap-3 pb-6">
          <div className="bg-white/[0.09] backdrop-blur-2xl rounded-[16px] p-3.5 flex flex-col justify-between min-h-[122px]">
            <div className="flex items-center gap-1.5 text-[11.5px] text-white/55 font-medium">
              <Droplets className="w-3.5 h-3.5" />
              <span>Влажность</span>
            </div>
            <div>
              <div className="text-[28px] font-light text-white tracking-tight tabular-nums leading-none">
                88%
              </div>
              <div className="text-[12px] text-white/60 mt-1.5 leading-snug">
                Точка росы −22° прямо сейчас.
              </div>
            </div>
          </div>

          <div className="bg-white/[0.09] backdrop-blur-2xl rounded-[16px] p-3.5 flex flex-col justify-between min-h-[122px]">
            <div className="flex items-center gap-1.5 text-[11.5px] text-amber-200/80 font-medium">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Вероятность чуда</span>
            </div>
            <div>
              <div className="text-[28px] font-light text-amber-200 tracking-tight tabular-nums leading-none">
                100%
              </div>
              <div className="text-[12px] text-white/65 mt-1.5 leading-snug">
                Максимальный уровень волшебства.
              </div>
            </div>
          </div>

          <div className="bg-white/[0.09] backdrop-blur-2xl rounded-[16px] p-3.5 flex flex-col justify-between min-h-[122px]">
            <div className="flex items-center gap-1.5 text-[11.5px] text-white/55 font-medium">
              <Eye className="w-3.5 h-3.5" />
              <span>Видимость</span>
            </div>
            <div>
              <div className="text-[28px] font-light text-white tracking-tight tabular-nums leading-none">
                6 км
              </div>
              <div className="text-[12px] text-white/60 mt-1.5 leading-snug">
                Праздничная снежная метель.
              </div>
            </div>
          </div>

          <div className="bg-white/[0.09] backdrop-blur-2xl rounded-[16px] p-3.5 flex flex-col justify-between min-h-[122px]">
            <div className="flex items-center gap-1.5 text-[11.5px] text-white/55 font-medium">
              <Wind className="w-3.5 h-3.5" />
              <span>Ветер</span>
            </div>
            <div>
              <div className="text-[28px] font-light text-white tracking-tight tabular-nums leading-none">
                4 м/с
              </div>
              <div className="text-[12px] text-white/60 mt-1.5 leading-snug">
                С-З · Свежий северный бриз.
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default WeatherApp;
