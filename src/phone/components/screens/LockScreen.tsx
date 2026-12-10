import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useTransform,
  useReducedMotion,
} from 'framer-motion';
import { ShieldAlert, ChevronUp, Lock, Flashlight, Camera } from 'lucide-react';
import { NotificationItem } from '../../types';
import {
  vibrate,
  playTapSound,
  playUnlockSound,
  playCameraShutterSound,
} from '../../utils/haptics';
import { getUtc10TimeSnapshot } from '../../utils/timeZoneUtils';

interface LockScreenProps {
  onUnlock: () => void;
  onOpenNotification?: (targetApp: string) => void;
}

const LOCK_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    sender: 'Игорь Синяк',
    avatar: './assets/avatar_igor_sinyak.webp',
    title: 'ПодвалГрам',
    message: 'БОЖЕЧКИ КТО-ТО ВЗЛОМАЛ МОЙ АЙФОН!! Не трогайте заказ Birkin из Парижа и выйдите из галереи!! 😱👜',
    time: '2 мин назад',
  },
  {
    id: 'notif-2',
    sender: 'Kai Angel',
    avatar: './assets/avatar_kai_angel.webp',
    title: 'ПодвалГрам',
    message: 'синяк в панике раскидал код от сейфа между чатом и сапёром. заходи посмотри на этот цирк 🦇',
    time: '5 мин назад',
  },
  {
    id: 'notif-3',
    sender: 'Система Безопасности',
    avatar: '',
    title: 'Security Core',
    message: 'ВЗЛОМ ВЫПОЛНЕН: Доступ к VIP-телефону открыт. Собери 4 цифры ПИН-кода для Сейфа.',
    time: 'Только что',
  },
];

export const LockScreen: React.FC<LockScreenProps> = ({ onUnlock, onOpenNotification }) => {
  const [flashlightOn, setFlashlightOn] = useState(false);
  const [shutterFlashKey, setShutterFlashKey] = useState<number | null>(null);
  const [utc10Snap, setUtc10Snap] = useState(() => getUtc10TimeSnapshot());
  const isDraggingRef = useRef(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const interval = setInterval(() => {
      setUtc10Snap(getUtc10TimeSnapshot());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const dragY = useMotionValue(0);
  const lockOpacity = useTransform(dragY, [0, -140], [1, 0]);
  const lockScale = useTransform(dragY, [0, -140], [1, 0.92]);

  const handleDragStart = () => {
    isDraggingRef.current = true;
  };

  const handleDragEnd = (_: unknown, info: { offset: { y: number }; velocity: { y: number } }) => {
    if (info.offset.y < -65 || info.velocity.y < -280) {
      vibrate([25, 40, 50]);
      playUnlockSound();
      onUnlock();
    }
    requestAnimationFrame(() => {
      isDraggingRef.current = false;
    });
  };

  const toggleFlashlight = (e: React.MouseEvent) => {
    e.stopPropagation();
    vibrate(30);
    playTapSound(650, 0.05);
    setFlashlightOn((prev) => !prev);
  };

  const handleCameraShot = (e: React.MouseEvent) => {
    e.stopPropagation();
    vibrate([15, 30, 15]);
    playCameraShutterSound();
    setShutterFlashKey((prev) => (prev ?? 0) + 1);
  };

  return (
    <motion.div
      style={{ y: dragY, opacity: lockOpacity, scale: lockScale }}
      drag="y"
      dragConstraints={{ top: -200, bottom: 0 }}
      dragElastic={0.25}
      dragSnapToOrigin
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      className="phone-lock-screen relative w-full h-full flex flex-col justify-between pt-6 pb-3 px-5 select-none z-10 cursor-grab active:cursor-grabbing font-sans"
    >
      <AnimatePresence>
        {shutterFlashKey !== null && (
          <motion.div
            key={shutterFlashKey}
            data-testid="lock-camera-flash"
            initial={{ opacity: 0.9, scale: 0.985 }}
            animate={{ opacity: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.38, ease: 'easeOut' }}
            onAnimationComplete={() => setShutterFlashKey(null)}
            className="pointer-events-none absolute inset-0 z-50 bg-white border-[6px] border-white/90"
          />
        )}
      </AnimatePresence>

      <div className="flex flex-col items-center">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-1 text-white/80"
        >
          <Lock className="w-4 h-4 stroke-[2.2]" />
        </motion.div>

        <div className="text-[13px] font-semibold text-white/85 tracking-tight mb-0.5">
          {utc10Snap.dateLong}
        </div>

        <div
          data-testid="lock-screen-time"
          className="text-[clamp(2.8rem,8vh,4.25rem)] font-extrabold tracking-tighter text-white/95 leading-none drop-shadow-[0_4px_28px_rgba(255,255,255,0.18)] font-sans tabular-nums"
        >
          {utc10Snap.hm}
        </div>
      </div>

      <div className="phone-lock-notifs flex flex-col gap-2 my-auto w-full max-w-[390px] mx-auto z-20">
        <div className="flex items-center justify-between px-1.5 mb-0.5">
          <span className="text-[11px] font-bold text-white/60 uppercase tracking-wider">
            Уведомления
          </span>
          <span className="text-[10px] text-white/50 font-mono">
            {LOCK_NOTIFICATIONS.length} новых
          </span>
        </div>

        {LOCK_NOTIFICATIONS.map((notif, idx) => (
          <motion.div
            key={notif.id}
            initial={reducedMotion ? false : { opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={
              reducedMotion
                ? { duration: 0.1 }
                : {
                    type: 'spring',
                    stiffness: 350,
                    damping: 25,
                    delay: idx * 0.07,
                  }
            }
            onClick={() => {
              if (isDraggingRef.current) return;
              vibrate(25);
              playTapSound();
              if (onOpenNotification) {
                if (notif.id === 'notif-1' || notif.id === 'notif-2') {
                  onOpenNotification('messenger');
                } else {
                  onOpenNotification('safe');
                }
              } else {
                onUnlock();
              }
            }}
            className="phone-lock-card group relative p-2.5 rounded-[20px] bg-white/[0.12] hover:bg-white/[0.16] active:scale-[0.98] border border-white/15 backdrop-blur-2xl shadow-[0_8px_24px_rgba(0,0,0,0.4)] transition-all cursor-pointer overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/25 to-transparent" />

            <div className="flex items-start gap-2.5">
              {notif.avatar ? (
                <div className="relative w-9 h-9 rounded-[11px] overflow-hidden bg-zinc-800 border border-white/20 flex-shrink-0 shadow-sm">
                  <img
                    src={notif.avatar}
                    alt={notif.sender}
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border border-black rounded-full" />
                </div>
              ) : (
                <div className="w-9 h-9 rounded-[11px] bg-gradient-to-br from-red-600/40 to-amber-600/40 border border-red-500/40 flex items-center justify-center text-red-400 flex-shrink-0 shadow-sm">
                  <ShieldAlert className="w-4 h-4 animate-pulse" />
                </div>
              )}

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 min-w-0 mb-0.5">
                  <div className="flex items-center gap-1.5 min-w-0 truncate">
                    <span className="text-xs font-bold text-white tracking-tight truncate min-w-0">
                      {notif.sender}
                    </span>
                    <span className="text-[10px] font-normal text-white/50 shrink-0">
                      • {notif.title}
                    </span>
                  </div>
                  <span className="text-[10px] text-white/50 font-mono shrink-0 whitespace-nowrap">
                    {notif.time}
                  </span>
                </div>
                <p className="text-xs text-white/85 leading-snug line-clamp-2 font-normal">
                  {notif.message}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="phone-lock-bottom w-full flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={() => {
            if (isDraggingRef.current) return;
            vibrate(30);
            playUnlockSound();
            onUnlock();
          }}
          className="flex flex-col items-center gap-0.5 cursor-pointer active:opacity-60 transition-opacity"
        >
          <motion.div
            animate={reducedMotion ? undefined : { y: [-3, 3, -3] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <ChevronUp className="w-5 h-5 text-white/70" />
          </motion.div>
          <span className="text-[11px] font-semibold text-white/70 tracking-wider">
            Смахните вверх для разблокировки
          </span>
        </button>

        <div className="w-full flex items-center justify-between px-3 pt-0.5">
          <button
            type="button"
            onClick={toggleFlashlight}
            className={`phone-lock-action-btn w-12 h-12 rounded-full backdrop-blur-2xl border flex items-center justify-center transition-all duration-150 active:scale-90 shadow-lg ${
              flashlightOn
                ? 'bg-white text-black border-white shadow-[0_0_20px_rgba(255,255,255,0.7)]'
                : 'bg-black/40 border-white/20 text-white hover:bg-black/60'
            }`}
            title="Фонарик"
            aria-label="Фонарик"
          >
            <Flashlight className="w-5 h-5 fill-current" />
          </button>

          <button
            type="button"
            data-testid="lock-camera-btn"
            onClick={handleCameraShot}
            className="phone-lock-action-btn w-12 h-12 rounded-full bg-black/40 border border-white/20 backdrop-blur-2xl text-white flex items-center justify-center transition-all duration-150 active:scale-90 hover:bg-black/60 shadow-lg"
            title="Камера"
            aria-label="Камера"
          >
            <Camera className="w-5 h-5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};
