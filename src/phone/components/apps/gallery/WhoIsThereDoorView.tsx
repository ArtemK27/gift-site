import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  PanInfo,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { PAST_YEAR_ARCHIVE_PHOTOS } from './galleryData';
import { getGlobalSound, playTapSound, playUnlockSound, vibrate } from '../../../utils/haptics';

interface WhoIsThereDoorViewProps {
  knockCount: number;
  onKnock: () => void;
  onReset: () => void;
}

const KNOCK_WHISPERS = [
  'Постучи трижды — из-под двери тянется тёплый свет',
  'Тук-тук… За дверью кто-то зашуршал и тихо смеётся',
  'Щеколда щёлкнула — ещё один стук, и она откроется',
  'Открывается…',
];

const SNOW_MOTES = [
  { id: 1, left: '16%', size: 3, delay: 0, dur: 5.5 },
  { id: 2, left: '31%', size: 2.5, delay: 0.9, dur: 6.2 },
  { id: 3, left: '48%', size: 4, delay: 0.3, dur: 4.8 },
  { id: 4, left: '62%', size: 2.5, delay: 1.4, dur: 5.9 },
  { id: 5, left: '76%', size: 3.5, delay: 0.6, dur: 5.1 },
  { id: 6, left: '84%', size: 2, delay: 1.8, dur: 6.5 },
  { id: 7, left: '24%', size: 3, delay: 2.1, dur: 5.6 },
  { id: 8, left: '54%', size: 2, delay: 1.1, dur: 6.0 },
];

const STACK_OFFSETS = [
  { rotate: 0, y: 0, x: 0, scale: 1, opacity: 1 },
  { rotate: 3.8, y: 12, x: 10, scale: 0.94, opacity: 0.84 },
  { rotate: -4.2, y: 22, x: -12, scale: 0.88, opacity: 0.62 },
  { rotate: 2.2, y: 30, x: 6, scale: 0.83, opacity: 0.38 },
];

interface MemoryTopCardProps {
  photo: (typeof PAST_YEAR_ARCHIVE_PHOTOS)[number];
  navDir: 1 | -1;
  reducedMotion: boolean;
  lastDragEndRef: React.MutableRefObject<number>;
  onStep: (direction: 1 | -1) => void;
}

/**
 * Isolated top card in the Memories fan stack.
 * Owns its own local dragX MotionValue so live drag tilt never conflicts with
 * Framer Motion's `animate.rotate` and exiting cards never snap to x=0.
 * Uses parent-owned `lastDragEndRef` so the trailing mouseup click never
 * triggers on the newly mounted next card.
 */
const MemoryTopCard: React.FC<MemoryTopCardProps> = ({
  photo,
  navDir,
  reducedMotion,
  lastDragEndRef,
  onStep,
}) => {
  const dragX = useMotionValue(0);
  const dragRotate = useTransform(dragX, [-220, 0, 220], [-14, 0, 14]);
  const isDraggingRef = useRef(false);

  const handleDragStart = () => {
    isDraggingRef.current = true;
    lastDragEndRef.current = Date.now();
  };

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    isDraggingRef.current = false;
    lastDragEndRef.current = Date.now();
    if (info.offset.x < -55 || info.velocity.x < -300) {
      onStep(1);
    } else if (info.offset.x > 55 || info.velocity.x > 300) {
      onStep(-1);
    }
  };

  return (
    <motion.div
      data-testid="memory-top-card"
      style={{
        zIndex: 10,
        x: dragX,
        rotate: dragRotate,
      }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.75}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onTap={() => {
        if (isDraggingRef.current || Date.now() - lastDragEndRef.current < 260) return;
        onStep(1);
      }}
      initial={
        reducedMotion
          ? { opacity: 0 }
          : navDir === -1
          ? { x: -240, opacity: 0, scale: 0.96, y: 0 }
          : { x: 0, opacity: 0.9, scale: 0.94, y: 12 }
      }
      animate={{
        x: 0,
        opacity: 1,
        scale: 1,
        y: 0,
      }}
      exit={
        reducedMotion
          ? { opacity: 0 }
          : navDir === 1
          ? {
              x: -320,
              opacity: 0,
              transition: { duration: 0.24, ease: 'easeIn' },
            }
          : {
              x: 0,
              opacity: 0,
              scale: 0.94,
              y: 12,
              transition: { duration: 0.18, ease: 'easeOut' },
            }
      }
      transition={{
        type: 'spring',
        stiffness: 320,
        damping: 27,
      }}
      className="absolute inset-x-2 inset-y-2 rounded-[26px] overflow-hidden bg-[#141312] shadow-[0_24px_60px_rgba(0,0,0,0.68)] cursor-grab active:cursor-grabbing"
    >
      <img
        src={photo.image}
        alt={photo.title}
        draggable={false}
        decoding="async"
        className="w-full h-full object-cover"
      />

      {/* Warm Soft Scrim for Soulful Caption */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent"
      />

      <div className="absolute bottom-4 left-4 right-4 text-left">
        <h3 className="text-[18px] font-semibold tracking-[-0.015em] text-white leading-snug">
          {photo.title}
        </h3>
        <p className="text-[13px] text-white/80 leading-snug mt-1">
          {photo.caption}
        </p>
      </div>
    </motion.div>
  );
};

export const WhoIsThereDoorView: React.FC<WhoIsThereDoorViewProps> = ({
  knockCount,
  onKnock,
  onReset,
}) => {
  const reducedMotion = !!useReducedMotion();
  const [ripples, setRipples] = useState<Array<{ id: number; x: number; y: number }>>([]);
  const [shakeSeq, setShakeSeq] = useState(0);
  const [activeIdx, setActiveIdx] = useState(0);
  const [navDir, setNavDir] = useState<1 | -1>(1);
  const [showDeck, setShowDeck] = useState(false);

  const knockAudioRef = useRef<HTMLAudioElement | null>(null);
  const rippleSeqRef = useRef(0);
  const lastDragEndRef = useRef(0);

  const isDoorOpen = knockCount >= 3;
  const photos = PAST_YEAR_ARCHIVE_PHOTOS;
  const activePhoto = photos[activeIdx] ?? photos[0];

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const audio = new Audio('./assets/audio/knock.mp3');
    audio.preload = 'auto';
    audio.volume = 0.72;
    knockAudioRef.current = audio;
    return () => {
      audio.pause();
      knockAudioRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!isDoorOpen) {
      setShowDeck(false);
      setActiveIdx(0);
      setNavDir(1);
      return;
    }
    const timer = setTimeout(
      () => setShowDeck(true),
      reducedMotion ? 100 : 880
    );
    return () => clearTimeout(timer);
  }, [isDoorOpen, reducedMotion]);

  const playDoorKnockAudio = () => {
    if (!getGlobalSound()) return;
    const audio = knockAudioRef.current;
    if (audio) {
      try {
        audio.currentTime = 0;
        const promise = audio.play();
        if (promise && typeof promise.catch === 'function') {
          promise.catch(() => playTapSound(170, 0.08));
        }
        return;
      } catch {
        // Fallback to procedural tap
      }
    }
    playTapSound(170, 0.08);
  };

  const handleDoorTap = (e?: React.MouseEvent<HTMLElement>) => {
    if (isDoorOpen) return;
    vibrate([30, 40, 30]);
    playDoorKnockAudio();
    setShakeSeq((s) => s + 1);

    let rx = 50;
    let ry = 46;
    if (e && e.currentTarget && e.clientX) {
      const rect = e.currentTarget.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        rx = Math.max(12, Math.min(88, ((e.clientX - rect.left) / rect.width) * 100));
        ry = Math.max(12, Math.min(88, ((e.clientY - rect.top) / rect.height) * 100));
      }
    }
    const id = ++rippleSeqRef.current;
    setRipples((prev) => [...prev.slice(-3), { id, x: rx, y: ry }]);

    if (knockCount === 2) {
      setTimeout(() => playUnlockSound(), 200);
    }
    onKnock();
  };

  const stepPhoto = (direction: 1 | -1) => {
    vibrate(12);
    playTapSound(direction === 1 ? 520 : 440, 0.03);
    setNavDir(direction);
    setActiveIdx((i) => (i + direction + photos.length) % photos.length);
  };

  const lightIntensity = Math.min(1, 0.32 + knockCount * 0.24);

  // Background fan cards behind the interactive top card (depths 1..3)
  const backgroundStack = Array.from({ length: Math.min(3, photos.length - 1) }, (_, idx) => {
    const depth = idx + 1;
    const photoIdx = (activeIdx + depth) % photos.length;
    return {
      photo: photos[photoIdx],
      photoIdx,
      depth,
    };
  }).reverse();

  return (
    <div
      data-testid="who-is-there-stage"
      className="relative w-full h-full flex flex-col items-center justify-between overflow-hidden select-none bg-[#070709]"
    >
      <AnimatePresence mode="wait">
        {!showDeck ? (
          <motion.div
            key="door-stage"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.08 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="relative w-full h-full flex flex-col items-center justify-between pt-12 pb-10 px-6 overflow-hidden"
            style={{
              background:
                'radial-gradient(ellipse 95% 55% at 50% 82%, rgba(180, 110, 42, 0.16) 0%, rgba(18, 15, 13, 0.92) 48%, #070709 100%)',
            }}
          >
            {/* Warm threshold light pool spilling across the hallway floor */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-[12%] left-1/2 -translate-x-1/2 w-[92%] h-28 rounded-full blur-3xl transition-opacity duration-500"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(255, 198, 108, 0.52) 0%, rgba(232, 136, 52, 0.18) 55%, transparent 80%)',
                opacity: isDoorOpen ? 1 : lightIntensity,
              }}
            />

            {/* Full-stage 3D Architectural Door */}
            <div
              className="relative flex-1 w-full max-w-[274px] min-h-[200px] max-h-[470px] flex items-center justify-center my-2"
              style={{ perspective: '1200px' }}
            >
              {/* Subtle outer door frame / architectural jamb */}
              <div className="relative w-full h-full rounded-t-[24px] p-[7px] pb-[4px] bg-gradient-to-b from-[#231f1d] via-[#151312] to-[#0c0b0b] shadow-[0_30px_80px_rgba(0,0,0,0.85)]">
                {/* Warm Golden Interior revealed as the door swings open */}
                <div
                  className="absolute inset-[7px] bottom-[4px] rounded-t-[18px] overflow-hidden"
                  style={{
                    background:
                      'radial-gradient(ellipse 80% 75% at 50% 42%, #fff3d1 0%, #f7be65 44%, #c97228 84%, #6a3210 100%)',
                  }}
                >
                  {/* Soft drifting holiday snowflakes inside the warm room */}
                  {!reducedMotion &&
                    SNOW_MOTES.map((mote) => (
                      <motion.span
                        key={mote.id}
                        aria-hidden="true"
                        initial={{ y: -20, opacity: 0 }}
                        animate={{
                          y: ['-5%', '110%'],
                          opacity: [0, 0.9, 0.7, 0],
                        }}
                        transition={{
                          duration: mote.dur,
                          delay: mote.delay,
                          repeat: Infinity,
                          ease: 'linear',
                        }}
                        style={{
                          left: mote.left,
                          width: mote.size,
                          height: mote.size,
                        }}
                        className="absolute top-0 rounded-full bg-white/90 blur-[0.4px]"
                      />
                    ))}

                  {/* Warm photo fan peeking out as the door opens */}
                  {isDoorOpen &&
                    photos.slice(0, 4).map((photo, idx) => (
                      <motion.img
                        key={photo.id}
                        src={photo.image}
                        alt=""
                        initial={{ opacity: 0, scale: 0.35, y: 26, rotate: 0 }}
                        animate={{
                          opacity: [0, 0.95, 1],
                          scale: [0.4, 0.95, 1.08],
                          x: (idx - 1.5) * 32,
                          y: -12 - idx * 6,
                          rotate: (idx - 1.5) * 8,
                        }}
                        transition={{
                          duration: 0.7,
                          delay: 0.14 + idx * 0.06,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="pointer-events-none absolute left-1/2 top-1/2 -ml-12 -mt-14 w-24 h-28 rounded-[16px] object-cover shadow-2xl"
                      />
                    ))}
                </div>

                {/* Tactile 3D Swinging Door Leaf */}
                <motion.button
                  type="button"
                  data-testid="who-is-there-door-btn"
                  aria-label="Постучать в дверь КТО ТАМ?"
                  onClick={handleDoorTap}
                  animate={
                    isDoorOpen
                      ? { rotateY: -102, opacity: 0.94 }
                      : shakeSeq > 0 && !reducedMotion
                      ? { rotateY: [0, -3.5, 1, 0], scale: [1, 0.985, 1] }
                      : { rotateY: 0, scale: 1 }
                  }
                  transition={
                    isDoorOpen
                      ? { duration: 0.85, ease: [0.22, 1, 0.36, 1] }
                      : { duration: 0.28, ease: 'easeOut' }
                  }
                  style={{ transformOrigin: 'left center', transformStyle: 'preserve-3d' }}
                  className="relative z-20 w-full h-full rounded-t-[18px] bg-gradient-to-b from-[#1e1c1b] via-[#151414] to-[#0f0e0f] shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] flex flex-col items-center gap-3 py-4 px-5 cursor-pointer overflow-hidden"
                >
                  {/* Warm light leaking along the right door crack */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-0 top-3 bottom-0 w-[2px] bg-gradient-to-b from-amber-200/20 via-amber-300/75 to-amber-200 transition-opacity duration-500"
                    style={{ opacity: lightIntensity }}
                  />

                  {/* Peephole with faint warm glint */}
                  <div className="shrink-0 w-4 h-4 rounded-full bg-gradient-to-br from-[#d9b675] via-[#8c6a34] to-[#2e2212] p-[3px] shadow-md">
                    <div
                      className="w-full h-full rounded-full transition-opacity duration-500"
                      style={{
                        background:
                          'radial-gradient(circle at 40% 40%, #ffe6a8 0%, #c88032 55%, #1d140c 100%)',
                        opacity: Math.min(1, 0.45 + knockCount * 0.22),
                      }}
                    />
                  </div>

                  {/* Upper recessed architectural door panel (scales fluidly on 390x620 & 390x844) */}
                  <div className="w-full flex-1 min-h-0 rounded-[12px] bg-black/25 shadow-[inset_0_2px_8px_rgba(0,0,0,0.65),0_1px_0_rgba(255,255,255,0.05)] flex flex-col items-center justify-center px-3">
                    <span className="text-[15px] font-semibold tracking-[0.22em] text-[#e6c88a]/90">
                      КТО ТАМ?
                    </span>
                    <span className="text-[11px] text-white/30 mt-1">Архив 2026</span>
                  </div>

                  {/* Sculpted Brushed-Brass Lever Handle */}
                  <div className="shrink-0 w-full flex items-center justify-end pr-1 py-0.5">
                    <div className="flex items-center">
                      <div className="w-8 h-[7px] rounded-full bg-gradient-to-r from-[#b89254] via-[#ecd39c] to-[#9b763d] shadow-[0_2px_6px_rgba(0,0,0,0.6)]" />
                      <div className="w-3.5 h-3.5 -ml-1.5 rounded-full bg-gradient-to-br from-[#dfbe7e] to-[#6e5124] shadow-inner" />
                    </div>
                  </div>

                  {/* Lower recessed architectural door panel */}
                  <div className="w-full flex-1 min-h-0 rounded-[12px] bg-black/25 shadow-[inset_0_2px_8px_rgba(0,0,0,0.65),0_1px_0_rgba(255,255,255,0.05)]" />

                  {/* Concentric Acoustic Knock Ripples */}
                  <AnimatePresence>
                    {ripples.map((r) => (
                      <motion.span
                        key={r.id}
                        initial={{ opacity: 0.65, scale: 0.15 }}
                        animate={{ opacity: 0, scale: 2.6 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.55, ease: 'easeOut' }}
                        style={{ left: `${r.x}%`, top: `${r.y}%` }}
                        className="pointer-events-none absolute -ml-9 -mt-9 w-[72px] h-[72px] rounded-full border border-amber-200/70"
                      />
                    ))}
                  </AnimatePresence>
                </motion.button>

                {/* Bright warm golden light crack beneath the door threshold */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-[2px] left-[12px] right-[12px] h-[3.5px] rounded-full bg-gradient-to-r from-amber-500/30 via-[#ffebb8] to-amber-500/30 z-30 transition-opacity duration-500"
                  style={{
                    opacity: isDoorOpen ? 1 : lightIntensity,
                    boxShadow: `0 0 ${14 + knockCount * 6}px rgba(255, 206, 118, 0.9)`,
                  }}
                />
              </div>
            </div>

            {/* Warm Minimal Bottom Prompt */}
            <div className="relative z-20 w-full max-w-[300px] flex flex-col items-center text-center pt-2">
              {/* Quiet 3-knock progress dots */}
              <div className="flex items-center gap-2 mb-2.5">
                {[1, 2, 3].map((step) => (
                  <span
                    key={step}
                    className={`h-[5px] rounded-full transition-all duration-300 ${
                      knockCount >= step ? 'w-5 bg-[#f0c778]' : 'w-[5px] bg-white/25'
                    }`}
                  />
                ))}
              </div>

              <p className="text-[13.5px] text-white/75 leading-snug min-h-[38px]">
                {KNOCK_WHISPERS[Math.min(knockCount, KNOCK_WHISPERS.length - 1)]}
              </p>

              <button
                type="button"
                data-testid="who-is-there-knock-btn"
                onClick={(e) => handleDoorTap(e)}
                disabled={isDoorOpen}
                className="mt-2 px-5 py-2.5 rounded-full bg-white/[0.11] hover:bg-white/[0.16] active:scale-95 backdrop-blur-xl text-[14px] font-medium text-white transition-all cursor-pointer disabled:opacity-50"
              >
                {isDoorOpen ? 'Открываем архив…' : `Постучать (${knockCount} из 3)`}
              </button>
            </div>
          </motion.div>
        ) : (
          /* ==================== FULLSCREEN MEMORIES FAN DECK ==================== */
          <motion.div
            key="archive-flyout-deck"
            data-testid="who-is-there-archive-deck"
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="relative w-full h-full flex flex-col items-center justify-between pt-12 pb-9 px-5 overflow-hidden"
          >
            {/* Dynamic Apple Photos Memories ambient blurred photo backdrop */}
            <AnimatePresence mode="sync">
              <motion.img
                key={`bg-${activePhoto.id}`}
                src={activePhoto.image}
                alt=""
                aria-hidden="true"
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.34 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
                className="pointer-events-none absolute inset-0 w-full h-full object-cover scale-125 blur-3xl saturate-125"
              />
            </AnimatePresence>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/70 via-black/45 to-black/85"
            />

            {/* Soft Warm Holiday Snowflakes drifting in background */}
            {!reducedMotion && (
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                {SNOW_MOTES.map((mote) => (
                  <motion.span
                    key={`mem-snow-${mote.id}`}
                    initial={{ y: -20, opacity: 0 }}
                    animate={{
                      y: ['-5%', '105%'],
                      opacity: [0, 0.55, 0.35, 0],
                    }}
                    transition={{
                      duration: mote.dur + 2.5,
                      delay: mote.delay,
                      repeat: Infinity,
                      ease: 'linear',
                    }}
                    style={{
                      left: mote.left,
                      width: mote.size,
                      height: mote.size,
                    }}
                    className="absolute top-0 rounded-full bg-amber-100/80 blur-[0.5px]"
                  />
                ))}
              </div>
            )}

            {/* Quiet Top Memory Header */}
            <div className="relative z-10 text-center">
              <div className="text-[11.5px] font-medium text-amber-200/75 tracking-wide">
                Воспоминания · Прошлый год
              </div>
              <div className="text-[12px] text-white/45 tabular-nums mt-0.5">
                {activeIdx + 1} из {photos.length}
              </div>
            </div>

            {/* Interactive Swipeable Fan Stack (Full-screen breathing room, zero hard borders) */}
            <div className="relative z-10 flex-1 w-full max-w-[336px] min-h-[215px] max-h-[480px] my-2 flex items-center justify-center">
              {/* Background Fanned Stack Cards (depths 1..3) */}
              {backgroundStack.map(({ photo, depth }) => {
                const stackStyle = STACK_OFFSETS[depth] ?? STACK_OFFSETS[3];
                return (
                  <motion.div
                    key={`bg-card-${photo.id}`}
                    animate={{
                      opacity: stackStyle.opacity,
                      scale: stackStyle.scale,
                      x: stackStyle.x,
                      y: stackStyle.y,
                      rotate: stackStyle.rotate,
                    }}
                    transition={{
                      type: 'spring',
                      stiffness: 300,
                      damping: 28,
                    }}
                    style={{ zIndex: 10 - depth }}
                    className="pointer-events-none absolute inset-x-2 inset-y-2 rounded-[26px] overflow-hidden bg-[#141312] shadow-[0_20px_50px_rgba(0,0,0,0.6)]"
                  >
                    <img
                      src={photo.image}
                      alt=""
                      aria-hidden="true"
                      draggable={false}
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  </motion.div>
                );
              })}

              {/* Interactive Draggable Top Card */}
              <AnimatePresence initial={false} mode="popLayout">
                <MemoryTopCard
                  key={activePhoto.id}
                  photo={activePhoto}
                  navDir={navDir}
                  reducedMotion={reducedMotion}
                  lastDragEndRef={lastDragEndRef}
                  onStep={stepPhoto}
                />
              </AnimatePresence>
            </div>

            {/* Minimal Bottom Scrubber Dots + Subtle Replay */}
            <div className="relative z-10 w-full flex flex-col items-center gap-3 pt-2">
              <div className="flex items-center justify-center gap-1.5">
                {photos.map((photo, idx) => (
                  <button
                    key={photo.id}
                    type="button"
                    aria-label={`Воспоминание ${idx + 1}: ${photo.title}`}
                    onClick={() => {
                      vibrate(10);
                      playTapSound(520, 0.03);
                      setNavDir(idx >= activeIdx ? 1 : -1);
                      setActiveIdx(idx);
                    }}
                    className={`h-[6px] rounded-full transition-all duration-200 cursor-pointer ${
                      idx === activeIdx
                        ? 'w-5 bg-white'
                        : 'w-[6px] bg-white/30 hover:bg-white/55'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  vibrate(14);
                  playTapSound(420, 0.04);
                  onReset();
                }}
                className="inline-flex items-center gap-1.5 py-1 px-3 text-[13px] text-white/50 hover:text-white/85 active:opacity-60 transition-colors cursor-pointer"
              >
                <RotateCcw size={13} />
                <span>Закрыть дверь</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
