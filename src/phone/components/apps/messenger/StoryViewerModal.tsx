import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { CHARACTERS, STORIES_DATA } from './storyData';
import { CharacterAvatar } from './CharacterAvatar';
import { playTapSound, vibrate } from '../../../utils/haptics';

interface StoryViewerModalProps {
  initialStoryIndex: number;
  reducedMotion: boolean;
  onMarkViewed: (storyId: string) => void;
  onClose: () => void;
}

interface FloatingReaction {
  id: number;
  emoji: string;
  offsetX: number;
}

const REACTION_EMOJIS = ['🔥', '😂', '💅', '🖤'] as const;

export const StoryViewerModal: React.FC<StoryViewerModalProps> = ({
  initialStoryIndex,
  reducedMotion,
  onMarkViewed,
  onClose,
}) => {
  const [storyIdx, setStoryIdx] = useState(initialStoryIndex);
  const [slideIdx, setSlideIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [floatingReactions, setFloatingReactions] = useState<FloatingReaction[]>([]);

  const pointerDownAtRef = useRef<number>(0);
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reactionSeqRef = useRef(0);
  const cleanupTimersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());

  const story = STORIES_DATA[storyIdx];
  const character = story ? CHARACTERS[story.characterId] : null;
  const slide = story?.slides[slideIdx];
  const slideDuration = slide?.durationMs ?? 5000;

  useEffect(() => {
    if (story) {
      onMarkViewed(story.id);
    }
  }, [story, onMarkViewed]);

  useEffect(() => {
    return () => {
      if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
      cleanupTimersRef.current.forEach(clearTimeout);
      cleanupTimersRef.current.clear();
    };
  }, []);

  const goNext = useCallback(() => {
    if (!story) {
      onClose();
      return;
    }
    if (slideIdx < story.slides.length - 1) {
      setSlideIdx((prev) => prev + 1);
      setProgress(0);
    } else if (storyIdx < STORIES_DATA.length - 1) {
      setStoryIdx((prev) => prev + 1);
      setSlideIdx(0);
      setProgress(0);
    } else {
      onClose();
    }
  }, [onClose, slideIdx, story, storyIdx]);

  const goPrev = useCallback(() => {
    if (slideIdx > 0) {
      setSlideIdx((prev) => prev - 1);
      setProgress(0);
    } else if (storyIdx > 0) {
      const prevStory = STORIES_DATA[storyIdx - 1];
      setStoryIdx((prev) => prev - 1);
      setSlideIdx(Math.max(0, prevStory.slides.length - 1));
      setProgress(0);
    } else {
      setProgress(0);
    }
  }, [slideIdx, storyIdx]);

  useEffect(() => {
    if (!slide || isPaused) return;
    let rafId = 0;
    let lastNow = performance.now();

    const step = (now: number) => {
      const dt = Math.min(100, Math.max(0, now - lastNow));
      lastNow = now;
      setProgress((prev) => {
        const next = prev + dt / slideDuration;
        if (next >= 1) {
          queueMicrotask(goNext);
          return 1;
        }
        return next;
      });
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [slide, isPaused, slideDuration, goNext]);

  const handleStagePointerDown = () => {
    pointerDownAtRef.current = Date.now();
    if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
    holdTimerRef.current = setTimeout(() => {
      setIsPaused(true);
    }, 180);
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    const heldMs = Date.now() - pointerDownAtRef.current;
    if (isPaused || heldMs >= 220) {
      setIsPaused(false);
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const relativeX = (e.clientX - rect.left) / Math.max(1, rect.width);
    vibrate(12);
    playTapSound(relativeX < 0.33 ? 420 : 560, 0.03);
    if (relativeX < 0.33) {
      goPrev();
    } else {
      goNext();
    }
  };

  const handleStagePointerCancel = () => {
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setIsPaused(false);
  };

  const triggerReaction = (emoji: string) => {
    vibrate(18);
    playTapSound(640, 0.04);
    const id = ++reactionSeqRef.current;
    const offsetX = (Math.random() - 0.5) * 90;
    setFloatingReactions((prev) => [...prev, { id, emoji, offsetX }]);
    const timer = setTimeout(() => {
      cleanupTimersRef.current.delete(timer);
      setFloatingReactions((prev) => prev.filter((item) => item.id !== id));
    }, 1150);
    cleanupTimersRef.current.add(timer);
  };

  if (!story || !character || !slide) return null;

  return (
    <motion.div
      data-testid="story-viewer-modal"
      initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.2 }}
      className="absolute inset-0 z-50 bg-[#05060a] flex flex-col overflow-hidden select-none"
    >
      {/* Background visual layer (Ken Burns photo or editorial gradient card) */}
      <div
        key={`${story.id}-${slide.id}`}
        style={{ background: slide.gradient }}
        className="absolute inset-0 overflow-hidden"
      >
        {slide.image ? (
          <img
            src={slide.image}
            alt={character.name}
            className={`w-full h-full object-cover ${
              reducedMotion ? '' : 'animate-story-kenburns'
            }`}
            style={{ animationPlayState: isPaused ? 'paused' : 'running' }}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center px-8 text-center">
            <div className="w-20 h-20 rounded-3xl bg-white/10 border border-white/20 backdrop-blur-md flex items-center justify-center mb-5 shadow-2xl">
              <CharacterAvatar
                src={character.avatar}
                initials={character.fallbackInitials}
                gradient={character.accentGradient}
                className="w-16 h-16"
                textClassName="text-xl"
              />
            </div>
            {slide.headline && (
              <div className="text-2xl font-black tracking-tight text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.6)] leading-tight">
                {slide.headline}
              </div>
            )}
          </div>
        )}
        {/* Top & bottom readability scrims */}
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/80 via-black/40 to-transparent pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-black/90 via-black/55 to-transparent pointer-events-none" />
      </div>

      {/* Tap / Press-and-hold navigation stage */}
      <div
        data-testid="story-tap-stage"
        onPointerDown={handleStagePointerDown}
        onPointerUp={handleStagePointerUp}
        onPointerCancel={handleStagePointerCancel}
        onPointerLeave={handleStagePointerCancel}
        className="absolute inset-0 z-10 cursor-pointer"
      />

      {/* Top progress bars & header */}
      <div className="relative z-20 px-3 pt-3 pb-2 pointer-events-none">
        <div className="flex items-center gap-1.5 mb-2.5">
          {story.slides.map((s, idx) => {
            const fillPct =
              idx < slideIdx ? 100 : idx === slideIdx ? Math.min(100, progress * 100) : 0;
            return (
              <div
                key={s.id}
                className="flex-1 h-[3px] rounded-full bg-white/25 overflow-hidden"
              >
                <div
                  className="h-full bg-white rounded-full transition-[width] duration-75 ease-linear"
                  style={{ width: `${fillPct}%` }}
                />
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <CharacterAvatar
              src={character.avatar}
              initials={character.fallbackInitials}
              gradient={character.accentGradient}
              alt={character.name}
              className="w-8 h-8 border border-white/30"
              textClassName="text-xs"
            />
            <div className="min-w-0">
              <div className="text-xs font-bold text-white truncate drop-shadow">
                {character.name}
              </div>
              <div className="text-[10px] text-white/75 font-mono">
                {isPaused ? 'На паузе' : slide.timeLabel}
              </div>
            </div>
          </div>

          <button
            type="button"
            aria-label="Закрыть сторис"
            onClick={(e) => {
              e.stopPropagation();
              vibrate(15);
              playTapSound(400, 0.04);
              onClose();
            }}
            className="pointer-events-auto w-8 h-8 rounded-full bg-black/45 hover:bg-black/70 border border-white/20 backdrop-blur-md flex items-center justify-center text-white active:scale-90 transition-all"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Floating emoji reactions */}
      <div className="pointer-events-none absolute inset-x-0 bottom-24 z-30 flex justify-center">
        <AnimatePresence>
          {floatingReactions.map((r) => (
            <motion.span
              key={r.id}
              initial={{ opacity: 0, y: 12, x: r.offsetX, scale: 0.6 }}
              animate={{ opacity: [0, 1, 1, 0], y: -170, x: r.offsetX * 1.15, scale: [0.8, 1.35, 1.1] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.05, ease: 'easeOut' }}
              className="absolute text-3xl drop-shadow-[0_4px_12px_rgba(0,0,0,0.65)]"
            >
              {r.emoji}
            </motion.span>
          ))}
        </AnimatePresence>
      </div>

      {/* Bottom caption + emoji reaction pills */}
      <div className="relative z-20 mt-auto px-4 pb-9 pt-2 space-y-3 pointer-events-none">
        {slide.badge && (
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/15 border border-white/25 backdrop-blur-md text-[10px] font-mono font-bold tracking-wider text-amber-200 uppercase">
            {slide.badge}
          </span>
        )}

        <div className="p-3.5 rounded-2xl bg-black/45 border border-white/15 backdrop-blur-xl shadow-xl">
          <p className="text-sm text-white/95 leading-relaxed font-medium">{slide.caption}</p>
        </div>

        <div className="pointer-events-auto flex items-center justify-between gap-2">
          <span className="text-[11px] text-white/55">Реакция:</span>
          <div className="flex items-center gap-2">
            {REACTION_EMOJIS.map((emoji) => (
              <motion.button
                key={emoji}
                type="button"
                whileTap={{ scale: 0.82 }}
                onClick={(e) => {
                  e.stopPropagation();
                  triggerReaction(emoji);
                }}
                aria-label={`Отправить реакцию ${emoji}`}
                className="w-10 h-10 rounded-full bg-white/12 hover:bg-white/22 border border-white/20 backdrop-blur-xl text-lg flex items-center justify-center shadow-lg transition-colors"
              >
                {emoji}
              </motion.button>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
