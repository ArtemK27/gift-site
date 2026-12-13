import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ChevronLeft,
  Volume2,
  VolumeX,
  Vibrate,
  Check,
  KeyRound,
  RotateCcw,
  ArrowLeftCircle,
} from 'lucide-react';
import { useSettings, WallpaperId } from '../../../context/SettingsContext';
import { vibrate, playTapSound, playGlitchSound } from '../../../utils/haptics';
import { WALLPAPER_OPTIONS } from './wallpapersData';

interface SettingsAppProps {
  onBack: () => void;
  onReplayIntro?: () => void;
}

export const SettingsApp: React.FC<SettingsAppProps> = ({ onBack, onReplayIntro }) => {
  const {
    soundEnabled,
    hapticsEnabled,
    wallpaper,
    cipherCode,
    setSoundEnabled,
    setHapticsEnabled,
    setWallpaper,
    resetQuestProgress,
  } = useSettings();

  const [confirmReset, setConfirmReset] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) clearTimeout(resetTimerRef.current);
    };
  }, []);

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (next) playTapSound(600, 0.05);
    vibrate(20);
  };

  const handleToggleHaptics = () => {
    const next = !hapticsEnabled;
    setHapticsEnabled(next);
    if (next) vibrate([25, 40]);
    playTapSound(480, 0.04);
  };

  const handleSelectWallpaper = (id: WallpaperId) => {
    vibrate(20);
    playTapSound(520, 0.04);
    setWallpaper(id);
  };

  const handleReset = () => {
    vibrate([40, 80, 120]);
    playGlitchSound();
    resetQuestProgress();
    setConfirmReset(false);
    setResetSuccess(true);
    if (resetTimerRef.current !== null) clearTimeout(resetTimerRef.current);
    resetTimerRef.current = setTimeout(() => setResetSuccess(false), 2600);
  };

  return (
    <div className="relative w-full h-full flex flex-col bg-[#000000] text-white select-none z-30 overflow-hidden font-sans">
      <header className="shrink-0 flex items-center justify-between px-4 h-[46px] bg-black/90 backdrop-blur-xl border-b border-white/[0.08] z-20">
        <button
          type="button"
          onClick={() => {
            vibrate(15);
            playTapSound(400, 0.04);
            onBack();
          }}
          className="flex items-center gap-0.5 text-[#0a84ff] active:opacity-55 transition-opacity -ml-1.5 py-1 pr-2 cursor-pointer"
          aria-label="Назад"
        >
          <ChevronLeft className="w-5 h-5 stroke-[2.3]" />
          <span className="text-[15px] font-normal">Домой</span>
        </button>

        <span className="text-[15px] font-semibold text-white tracking-tight">Настройки</span>

        <span className="w-[62px]" aria-hidden="true" />
      </header>

      <div className="flex-1 min-h-0 overflow-y-auto px-4 pt-3 pb-10 space-y-5 overscroll-contain touch-pan-y">
        <div className="pt-1">
          <h1 className="text-[30px] font-bold tracking-[-0.025em] text-white leading-tight">
            Настройки
          </h1>
        </div>

        <div className="bg-[#1c1c1e] rounded-[14px] p-3.5 flex items-center gap-3.5">
          <div className="relative w-14 h-14 rounded-full overflow-hidden bg-zinc-800 shrink-0 flex items-center justify-center">
            {!avatarError ? (
              <img
                src="./assets/avatar_igor_sinyak.webp"
                alt="Игорь Синяк"
                decoding="async"
                className="w-full h-full object-cover"
                onError={() => setAvatarError(true)}
              />
            ) : (
              <span className="text-xl font-bold text-amber-200">ИС</span>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <h2 className="text-[18px] font-semibold text-white truncate">Игорь Синяк</h2>
            <p className="text-[13px] text-white/50 truncate mt-0.5">
              Аккаунт Apple, iCloud и пентхаус
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="px-3 text-[12.5px] font-medium text-white/45">
            Звуки и тактильность
          </div>
          <div className="bg-[#1c1c1e] rounded-[14px] overflow-hidden divide-y divide-white/[0.08]">
            <div className="flex items-center justify-between px-4 py-3">
              <div className="flex items-center gap-3">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center text-white ${
                    soundEnabled ? 'bg-[#34c759]' : 'bg-zinc-700'
                  }`}
                >
                  {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
                </div>
                <div>
                  <div className="text-sm font-medium text-white">Звуковые эффекты</div>
                  <div className="text-[11px] text-white/40">Тапы, клики сейфа, уведомления</div>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={soundEnabled}
                onClick={handleToggleSound}
                className={`w-12 h-7 rounded-full p-0.5 transition-colors duration-200 ease-in-out focus:outline-none ${
                  soundEnabled ? 'bg-[#34c759]' : 'bg-[#39393d]'
                }`}
              >
                <motion.div
                  className="w-6 h-6 rounded-full bg-white shadow-md"
                  animate={{ x: soundEnabled ? 20 : 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
              </button>
            </div>

            <div className="flex items-center justify-between px-4 py-3">
              <div className="flex items-center gap-3">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center text-white ${
                    hapticsEnabled ? 'bg-[#5856d6]' : 'bg-zinc-700'
                  }`}
                >
                  <Vibrate className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-medium text-white">Тактильный отклик</div>
                  <div className="text-[11px] text-white/40">Вибрация клавиш и анимаций</div>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={hapticsEnabled}
                onClick={handleToggleHaptics}
                className={`w-12 h-7 rounded-full p-0.5 transition-colors duration-200 ease-in-out focus:outline-none ${
                  hapticsEnabled ? 'bg-[#34c759]' : 'bg-[#39393d]'
                }`}
              >
                <motion.div
                  className="w-6 h-6 rounded-full bg-white shadow-md"
                  animate={{ x: hapticsEnabled ? 20 : 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="px-3 text-[12.5px] font-medium text-white/45">
            Обои и оформление
          </div>
          <div className="bg-[#1c1c1e] rounded-[14px] overflow-hidden divide-y divide-white/[0.08]">
            {WALLPAPER_OPTIONS.map((wp) => {
              const isSelected = wallpaper === wp.id;
              const IconComp = wp.icon;
              return (
                <button
                  key={wp.id}
                  type="button"
                  onClick={() => handleSelectWallpaper(wp.id)}
                  className="w-full flex items-center justify-between px-4 py-3 active:bg-white/[0.07] transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-[10px] bg-gradient-to-br ${wp.gradient} flex items-center justify-center shrink-0`}
                    >
                      <IconComp className="w-5 h-5" />
                    </div>
                    <div className="text-left min-w-0">
                      <div className="text-[15px] font-normal text-white truncate">{wp.title}</div>
                      <div className="text-[12px] text-white/45 truncate">{wp.description}</div>
                    </div>
                  </div>

                  <div className="shrink-0 ml-2">
                    {isSelected && (
                      <Check className="w-5 h-5 text-[#0a84ff] stroke-[2.5]" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="px-3 text-[12.5px] font-medium text-white/45">
            Об этом устройстве
          </div>
          <div className="bg-[#1c1c1e] rounded-[14px] overflow-hidden divide-y divide-white/[0.08] text-[14.5px]">
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-white/90">Имя</span>
              <span className="text-white/50">iPhone Игоря</span>
            </div>
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-white/90">Модель</span>
              <span className="text-white/50">iPhone 16 Pro</span>
            </div>
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-white/90">Версия iOS</span>
              <span className="text-white/50 tabular-nums">18.2</span>
            </div>
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-white/90">Статус</span>
              <span className="text-[#ff453a] font-medium">Система перехвачена</span>
            </div>
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-white/90">Хранилище</span>
              <span className="text-white/50 tabular-nums">512 ГБ</span>
            </div>
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-white/90 flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-[#ffd60a]" />
                <span>Шифр сейфа</span>
              </span>
              <span className="font-semibold text-[#ffd60a] tracking-[0.14em] tabular-nums">
                {cipherCode}
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-1.5 pt-1">
          <div className="px-3 text-[12.5px] font-medium text-white/45">
            Управление квестом
          </div>

          <div className="bg-[#1c1c1e] rounded-[14px] overflow-hidden divide-y divide-white/[0.08]">
            {onReplayIntro && (
              <button
                type="button"
                data-testid="settings-replay-intro-btn"
                onClick={() => {
                  vibrate(20);
                  playTapSound(520, 0.04);
                  onReplayIntro();
                }}
                className="w-full flex items-center gap-2.5 px-4 py-3.5 active:bg-white/[0.07] text-[#0a84ff] font-normal text-[15px] transition-colors cursor-pointer"
              >
                <ArrowLeftCircle className="w-4 h-4 shrink-0" />
                <span>Вернуться к открытке (Этап 1)</span>
              </button>
            )}

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => {
                  vibrate(20);
                  playTapSound(450, 0.04);
                  setConfirmReset(true);
                }}
                className="w-full flex items-center gap-2.5 px-4 py-3.5 active:bg-white/[0.07] text-[#ff453a] font-normal text-[15px] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 shrink-0" />
                <span>Сбросить прогресс квеста</span>
              </button>
            ) : (
              <div className="p-4 space-y-3">
                <div className="text-[13.5px] text-white/80 text-center">
                  Сбросить сохранённый прогресс сейфа и подсказок?
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      vibrate(15);
                      setConfirmReset(false);
                    }}
                    className="flex-1 py-2.5 rounded-[10px] bg-[#2c2c2e] active:bg-[#3a3a3c] text-[14px] font-medium text-white transition-colors cursor-pointer"
                  >
                    Отмена
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="flex-1 py-2.5 rounded-[10px] bg-[#ff453a] active:brightness-90 text-[14px] font-semibold text-white transition-all cursor-pointer"
                  >
                    Сбросить
                  </button>
                </div>
              </div>
            )}
          </div>

          {resetSuccess && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-center py-1 text-[13px] text-[#30d158] font-medium"
            >
              Прогресс сброшен
            </motion.div>
          )}
        </div>

        <div className="text-center pt-2 pb-8 text-[11px] text-white/30 space-y-0.5">
          <div>Apple Inc. • Designed by Cupertino &amp; VIP Penthouse</div>
          <div>New Year 2027 Interactive Gift OS</div>
        </div>
      </div>
    </div>
  );
};

export default SettingsApp;
