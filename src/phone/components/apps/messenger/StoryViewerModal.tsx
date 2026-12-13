import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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

export type StoryNavOutcome =
  | { type: 'slide'; slideIndex: number }
  | { type: 'restart' }
  | { type: 'close' };

export type StoryTransitionOutcome =
  | { type: 'slide'; storyIndex: number; slideIndex: number }
  | { type: 'restart'; storyIndex: number; slideIndex: number }
  | { type: 'close' };

/** Pure single-story slide navigation helper (kept for backwards compatibility) */
export function resolveStoryNavigation(
  currentSlideIndex: number,
  totalSlides: number,
  direction: 'next' | 'prev'
): StoryNavOutcome {
  if (totalSlides <= 0) {
    return { type: 'close' };
  }
  if (direction === 'next') {
    if (currentSlideIndex < totalSlides - 1) {
      return { type: 'slide', slideIndex: currentSlideIndex + 1 };
    }
    return { type: 'close' };
  }
  if (currentSlideIndex > 0) {
    return { type: 'slide', slideIndex: currentSlideIndex - 1 };
  }
  return { type: 'restart' };
}

/**
 * Pure Telegram-style cross-character story transition resolver (unit-tested).
 * - Next on last slide of character i -> first slide of character i+1 (Igor -> Kai -> madk1d)
 * - Next on last slide of final character -> close
 * - Prev on first slide of character i (i > 0) -> last slide of character i-1
 * - Prev on first slide of first character -> restart slide 0
 */
export function resolveStoryTransition(
  currentStoryIndex: number,
  currentSlideIndex: number,
  storySlideCounts: readonly number[],
  direction: 'next' | 'prev'
): StoryTransitionOutcome {
  if (
    storySlideCounts.length === 0 ||
    currentStoryIndex < 0 ||
    currentStoryIndex >= storySlideCounts.length
  ) {
    return { type: 'close' };
  }

  const currentTotal = storySlideCounts[currentStoryIndex] ?? 0;
  if (currentTotal <= 0) {
    return { type: 'close' };
  }

  if (direction === 'next') {
    if (currentSlideIndex < currentTotal - 1) {
      return { type: 'slide', storyIndex: currentStoryIndex, slideIndex: currentSlideIndex + 1 };
    }
    for (let nextIdx = currentStoryIndex + 1; nextIdx < storySlideCounts.length; nextIdx++) {
      if ((storySlideCounts[nextIdx] ?? 0) > 0) {
        return { type: 'slide', storyIndex: nextIdx, slideIndex: 0 };
      }
    }
    return { type: 'close' };
  }

  if (currentSlideIndex > 0) {
    return { type: 'slide', storyIndex: currentStoryIndex, slideIndex: currentSlideIndex - 1 };
  }

  for (let prevIdx = currentStoryIndex - 1; prevIdx >= 0; prevIdx--) {
    const prevCount = storySlideCounts[prevIdx] ?? 0;
    if (prevCount > 0) {
      return { type: 'slide', storyIndex: prevIdx, slideIndex: prevCount - 1 };
    }
  }

  return { type: 'restart', storyIndex: currentStoryIndex, slideIndex: 0 };
}

const REACTION_EMOJIS = ['❤️', '🔥', '😂', '💅'] as const;

export const StoryViewerModal: React.FC<StoryViewerModalProps> = ({
  initialStoryIndex,
  reducedMotion,
  onMarkViewed,
  onClose,
}) => {
  const [storyIdx, setStoryIdx] = useState(initialStoryIndex);
  const [slideIdx, setSlideIdx] = useState(0);
  const [storySwitchDir, setStorySwitchDir] = useState<1 | -1>(1);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [floatingReactions, setFloatingReactions] = useState<FloatingReaction[]>([]);

  const elapsedMsRef = useRef<number>(0);
  const storyIdxRef = useRef<number>(initialStoryIndex);
  const slideIdxRef = useRef<number>(0);
  const isClosingRef = useRef<boolean>(false);
  const pointerDownAtRef = useRef<number>(0);
  const wasHoldRef = useRef<boolean>(false);
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reactionSeqRef = useRef(0);
  const cleanupTimersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());

  const storySlideCounts = useMemo(
    () => STORIES_DATA.map((item) => item.slides.length),
    []
  );

  const story = STORIES_DATA[storyIdx];
  const character = story ? CHARACTERS[story.characterId] : null;
  const slide = story?.slides[slideIdx];
  const slideDuration = slide?.durationMs ?? 5000;

  const closeViewer = useCallback(() => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;
    setIsClosing(true);
    onClose();
  }, [onClose]);

  // Mark each character's story viewed as soon as we enter it
  useEffect(() => {
    if (story) {
      onMarkViewed(story.id);
    }
  }, [story, onMarkViewed]);

  // Defensive safeguard: if story/slide is invalid, never stay stuck
  useEffect(() => {
    if (!story || !character || !slide) {
      closeViewer();
    }
  }, [story, character, slide, closeViewer]);

  // Cleanup all timers on unmount
  useEffect(() => {
    return () => {
      if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
      cleanupTimersRef.current.forEach(clearTimeout);
      cleanupTimersRef.current.clear();
    };
  }, []);

  const applyTransition = useCallback(
    (direction: 'next' | 'prev') => {
      if (isClosingRef.current) return;
      const outcome = resolveStoryTransition(
        storyIdxRef.current,
        slideIdxRef.current,
        storySlideCounts,
        direction
      );

      if (outcome.type === 'close') {
        closeViewer();
        return;
      }

      elapsedMsRef.current = 0;
      setProgress(0);

      if (outcome.type === 'slide') {
        if (outcome.storyIndex !== storyIdxRef.current) {
          setStorySwitchDir(outcome.storyIndex > storyIdxRef.current ? 1 : -1);
          storyIdxRef.current = outcome.storyIndex;
          setStoryIdx(outcome.storyIndex);
        }
        slideIdxRef.current = outcome.slideIndex;
        setSlideIdx(outcome.slideIndex);
      }
    },
    [storySlideCounts, closeViewer]
  );

  const goNext = useCallback(() => applyTransition('next'), [applyTransition]);
  const goPrev = useCallback(() => applyTransition('prev'), [applyTransition]);

  // Smooth rAF timer — zero side effects inside React state updaters
  useEffect(() => {
    if (!slide || isPaused || isClosing) return;
    let rafId = 0;
    let lastNow = performance.now();
    let completed = false;

    const step = (now: number) => {
      if (completed || isClosingRef.current) return;
      const dt = Math.min(100, Math.max(0, now - lastNow));
      lastNow = now;
      elapsedMsRef.current += dt;

      const nextProgress = Math.min(1, elapsedMsRef.current / slideDuration);
      setProgress(nextProgress);

      if (elapsedMsRef.current >= slideDuration) {
        completed = true;
        goNext();
        return;
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => {
      completed = true;
      cancelAnimationFrame(rafId);
    };
  }, [storyIdx, slideIdx, slide, isPaused, isClosing, slideDuration, goNext]);

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (isClosingRef.current) return;
    pointerDownAtRef.current = Date.now();
    wasHoldRef.current = false;
    if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
    holdTimerRef.current = setTimeout(() => {
      wasHoldRef.current = true;
      setIsPaused(true);
    }, 200);
  };

  const handleStagePointerRelease = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    const heldMs = Date.now() - pointerDownAtRef.current;
    if (heldMs >= 200) {
      wasHoldRef.current = true;
    }
    setIsPaused(false);
  };

  // Handling tap navigation inside onClick (instead of onPointerUp) prevents
  // synthetic browser click-through onto the underlying chat list after close.
  const handleStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.preventDefault();
    if (isClosingRef.current) return;

    if (wasHoldRef.current) {
      wasHoldRef.current = false;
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

  const shouldKenBurns = Boolean(slide.image && !slide.isAnimated && !reducedMotion);

  return (
    <motion.div
      data-testid="story-viewer-modal"
      data-story-character={story.characterId}
      data-slide-index={slideIdx}
      initial={reducedMotion ? false : { opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.16, ease: 'easeOut' }}
      onClick={(e) => {
        e.stopPropagation();
        e.preventDefault();
      }}
      onPointerDown={(e) => e.stopPropagation()}
      onPointerUp={(e) => e.stopPropagation()}
      className="absolute inset-0 z-50 bg-[#0b0e14] flex flex-col overflow-hidden select-none pointer-events-auto"
    >
      {/* Full-bleed media stage with smooth Telegram character switch */}
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={`${story.id}-${slide.id}`}
          initial={reducedMotion ? false : { opacity: 0.35, x: storySwitchDir * 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0.2 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
          style={{ background: slide.image ? '#0b0e14' : slide.gradient }}
          className="absolute inset-0 overflow-hidden"
        >
          {slide.image ? (
            <img
              src={slide.image}
              alt={character.name}
              draggable={false}
              className={`w-full h-full object-cover ${
                shouldKenBurns ? 'animate-story-kenburns' : ''
              }`}
              style={
                shouldKenBurns ? { animationPlayState: isPaused ? 'paused' : 'running' } : undefined
              }
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center px-8 text-center">
              <CharacterAvatar
                src={character.avatar}
                initials={character.fallbackInitials}
                gradient={character.accentGradient}
                className="w-16 h-16 mb-5 shadow-2xl"
                textClassName="text-xl"
              />
              {slide.headline && (
                <div className="text-2xl font-black tracking-tight text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.6)] leading-tight">
                  {slide.headline}
                </div>
              )}
            </div>
          )}

          {/* Native Telegram-style top & bottom soft readability scrims */}
          <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/75 via-black/30 to-transparent pointer-events-none" />
          <div className="absolute inset-x-0 bottom-0 h-72 bg-gradient-to-t from-black/85 via-black/40 to-transparent pointer-events-none" />
        </motion.div>
      </AnimatePresence>

      {/* Tap / Press-and-hold navigation stage */}
      <div
        data-testid="story-tap-stage"
        onPointerDown={handleStagePointerDown}
        onPointerUp={handleStagePointerRelease}
        onPointerCancel={handleStagePointerRelease}
        onPointerLeave={handleStagePointerRelease}
        onClick={handleStageClick}
        className="absolute inset-0 z-10 cursor-pointer"
      />

      {/* Native Telegram Top Bar: 2px progress segments + author avatar/name/time + borderless X */}
      <div className="relative z-20 px-3 pt-2.5 pb-2 pointer-events-none">
        <div className="flex items-center gap-1 mb-2.5">
          {story.slides.map((s, idx) => {
            const fillPct =
              idx < slideIdx ? 100 : idx === slideIdx ? Math.min(100, progress * 100) : 0;
            return (
              <div
                key={s.id}
                className="flex-1 h-[2px] rounded-full bg-white/30 overflow-hidden"
              >
                <div
                  className="h-full bg-white rounded-full"
                  style={{ width: `${fillPct}%` }}
                />
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-2 px-0.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <CharacterAvatar
              src={character.avatar}
              initials={character.fallbackInitials}
              gradient={character.accentGradient}
              alt={character.name}
              className="w-9 h-9 ring-1 ring-white/15 shrink-0"
              textClassName="text-xs"
            />
            <div className="min-w-0">
              <div className="text-[13.5px] font-semibold text-white truncate leading-tight drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]">
                {character.name}
              </div>
              <div className="text-[11px] text-white/75 leading-tight mt-0.5 drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]">
                {isPaused ? 'На паузе' : slide.timeLabel}
              </div>
            </div>
          </div>

          <button
            type="button"
            aria-label="Закрыть сторис"
            onPointerDown={(e) => e.stopPropagation()}
            onPointerUp={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
              vibrate(15);
              playTapSound(400, 0.04);
              closeViewer();
            }}
            className="pointer-events-auto w-9 h-9 flex items-center justify-center text-white/90 hover:text-white active:scale-90 transition-transform drop-shadow-[0_1px_6px_rgba(0,0,0,0.75)]"
          >
            <X size={22} strokeWidth={2.2} />
          </button>
        </div>
      </div>

      {/* Floating emoji sparks */}
      <div className="pointer-events-none absolute inset-x-0 bottom-20 z-30 flex justify-center">
        <AnimatePresence>
          {floatingReactions.map((r) => (
            <motion.span
              key={r.id}
              initial={{ opacity: 0, y: 12, x: r.offsetX, scale: 0.6 }}
              animate={{
                opacity: [0, 1, 1, 0],
                y: -175,
                x: r.offsetX * 1.15,
                scale: [0.8, 1.35, 1.1],
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.05, ease: 'easeOut' }}
              className="absolute text-3xl drop-shadow-[0_4px_12px_rgba(0,0,0,0.65)]"
            >
              {r.emoji}
            </motion.span>
          ))}
        </AnimatePresence>
      </div>

      {/* Native Telegram borderless bottom caption + sleek reaction bar */}
      <div className="relative z-20 mt-auto px-4 pb-8 pt-2 space-y-4 pointer-events-none">
        <p className="text-[14.5px] text-white leading-[1.42] font-normal text-left drop-shadow-[0_1px_8px_rgba(0,0,0,0.8)]">
          {slide.caption}
        </p>

        <div className="pointer-events-auto flex items-center justify-end gap-3">
          {REACTION_EMOJIS.map((emoji) => (
            <motion.button
              key={emoji}
              type="button"
              whileTap={{ scale: 0.78 }}
              onPointerDown={(e) => e.stopPropagation()}
              onPointerUp={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                triggerReaction(emoji);
              }}
              aria-label={`Отправить реакцию ${emoji}`}
              className="w-10 h-10 rounded-full hover:bg-white/10 active:bg-white/15 text-[22px] flex items-center justify-center transition-colors drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]"
            >
              {emoji}
            </motion.button>
          ))}
        </div>
      </div>
    </motion.div>
  );
};
