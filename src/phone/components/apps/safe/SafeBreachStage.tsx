import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Fingerprint } from 'lucide-react';
import {
  vibrate,
  playTapSound,
  playUnlockSound,
  playAirlockOpenSound,
} from '../../../utils/haptics';
import { computeBreachKinematics } from './safeKinematics';
import { VaultDoorLayer } from './VaultDoorLayer';
import { VaultGearsLayer } from './VaultGearsLayer';
import { VaultLasersLayer } from './VaultLasersLayer';

export {
  SAFE_CIPHER_DIGITS,
  computeBreachKinematics,
  computeAngleDeltaDeg,
  type LaserBeamState,
  type GearState,
  type BreachKinematics,
} from './safeKinematics';

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface CryoVaporPuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  decay: number;
  tint: 'ice' | 'platinum';
}

interface SafeBreachStageProps {
  onBreachComplete: () => void;
}

const PROGRESS_RING_R = 128;
const PROGRESS_RING_CIRC = 2 * Math.PI * PROGRESS_RING_R;

const TOUCH_ID_RING_R = 30;
const TOUCH_ID_RING_CIRC = 2 * Math.PI * TOUCH_ID_RING_R;

export const SafeBreachStage: React.FC<SafeBreachStageProps> = ({ onBreachComplete }) => {
  const [progress, setProgress] = useState<number>(0);
  const [isHolding, setIsHolding] = useState<boolean>(false);
  const [isExiting, setIsExiting] = useState<boolean>(false);

  const fxCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressRef = useRef<number>(0);
  const isHoldingRef = useRef<boolean>(false);
  const completedRef = useRef<boolean>(false);
  const exitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const phaseStartTimeRef = useRef<number>(0);
  const phaseStartProgressRef = useRef<number>(0);
  const lastStageRef = useRef<number>(1);
  const lastLasersOffCountRef = useRef<number>(0);
  const lastSparkStepRef = useRef<number>(0);
  const boltCueFiredRef = useRef<boolean>(false);

  const sparksRef = useRef<SparkParticle[]>([]);
  const vaporRef = useRef<CryoVaporPuff[]>([]);

  const kin = computeBreachKinematics(progress);

  const spawnSparks = useCallback(
    (
      originX: number,
      originY: number,
      count: number,
      burstSpeed = 5.0,
      palette: string[] = ['#f3dda9', '#e6c88a', '#ffffff', '#bae6fd']
    ) => {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (0.35 + Math.random() * 0.9) * burstSpeed;
        sparksRef.current.push({
          x: originX + (Math.random() - 0.5) * 12,
          y: originY + (Math.random() - 0.5) * 12,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.85,
          life: 0,
          maxLife: 15 + Math.random() * 19,
          color: palette[i % palette.length],
          size: 1.4 + Math.random() * 1.7,
        });
      }
      if (sparksRef.current.length > 180) {
        sparksRef.current.splice(0, sparksRef.current.length - 180);
      }
    },
    []
  );

  const spawnCryoBurst = useCallback((cx: number, cy: number, count: number, spreadX: number) => {
    for (let i = 0; i < count; i++) {
      vaporRef.current.push({
        x: cx + (Math.random() - 0.5) * spreadX,
        y: cy + (Math.random() - 0.5) * 180,
        vx: (Math.random() - 0.5) * 1.6,
        vy: -(0.4 + Math.random() * 1.1),
        radius: 38 + Math.random() * 54,
        alpha: 0.11 + Math.random() * 0.1,
        decay: 0.0018 + Math.random() * 0.0012,
        tint: i % 2 === 0 ? 'ice' : 'platinum',
      });
    }
    if (vaporRef.current.length > 52) {
      vaporRef.current.splice(0, vaporRef.current.length - 52);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (exitTimerRef.current !== null) {
        clearTimeout(exitTimerRef.current);
      }
    };
  }, []);

  const finishBreachSequence = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    isHoldingRef.current = false;
    setIsHolding(false);
    setIsExiting(true);

    vibrate([45, 55, 140]);
    playUnlockSound();

    const canvas = fxCanvasRef.current;
    const cw = canvas?.clientWidth || 380;
    const ch = canvas?.clientHeight || 700;
    spawnSparks(cw / 2, ch * 0.42, 36, 7.6, ['#ffffff', '#bae6fd', '#f3dda9']);
    spawnCryoBurst(cw / 2, ch * 0.46, 14, cw * 0.8);

    exitTimerRef.current = setTimeout(() => {
      onBreachComplete();
    }, 320);
  }, [onBreachComplete, spawnCryoBurst, spawnSparks]);

  const updateBreachProgress = useCallback(
    (nextRaw: number, autoFinishOn100: boolean) => {
      const clamped = Math.max(0, Math.min(100, nextRaw));
      const prev = progressRef.current;
      progressRef.current = clamped;
      setProgress(clamped);

      const canvas = fxCanvasRef.current;
      const cw = canvas?.clientWidth || 380;
      const ch = canvas?.clientHeight || 700;
      const cx = cw / 2;
      const cy = ch / 2;

      const nextKin = computeBreachKinematics(clamped);

      if (clamped >= 18 && !boltCueFiredRef.current && clamped > prev) {
        boltCueFiredRef.current = true;
        vibrate([22, 20, 32]);
        playTapSound(320, 0.04);
        spawnSparks(cx, cy - 110, 8, 4.2, ['#bae6fd', '#e6c88a', '#ffffff']);
        spawnSparks(cx, cy + 110, 8, 4.2, ['#bae6fd', '#e6c88a', '#ffffff']);
      } else if (clamped < 10) {
        boltCueFiredRef.current = false;
      }

      if (clamped >= 26 && prev < 26) {
        playAirlockOpenSound('door');
        vibrate([35, 25, 65]);
        spawnCryoBurst(cx, cy, 10, 48);
      }

      if (clamped >= 62 && prev < 62) {
        playAirlockOpenSound('gears');
        vibrate([32, 22, 60]);
        spawnSparks(cx, cy, 26, 6.8, ['#f3dda9', '#e6c88a', '#ffffff', '#bae6fd']);
      }

      const sparkStep = Math.floor(clamped / 2);
      if (sparkStep > lastSparkStepRef.current && clamped > prev) {
        lastSparkStepRef.current = sparkStep;
        vibrate(9);

        if (nextKin.activeStage === 1) {
          const a = Math.random() * Math.PI * 2;
          spawnSparks(cx + Math.cos(a) * 68, cy + Math.sin(a) * 68, 4, 4.0);
          playTapSound(215 + Math.round(clamped * 3.4), 0.02);
        } else if (nextKin.activeStage === 2) {
          const contactPoints = [
            { x: cx - 32, y: cy - 68 },
            { x: cx + 54, y: cy - 42 },
            { x: cx - 56, y: cy - 8 },
            { x: cx + 12, y: cy + 46 },
            { x: cx - 44, y: cy + 88 },
            { x: cx + 74, y: cy + 56 },
          ];
          const pt = contactPoints[sparkStep % contactPoints.length];
          spawnSparks(pt.x, pt.y, 7, 4.6, ['#f3dda9', '#e6c88a', '#e2e8f0']);
          playTapSound(285 + Math.round((clamped - 35) * 4.5), 0.024);
        } else {
          playTapSound(505 + Math.round((clamped - 70) * 8), 0.02);
        }
      } else if (clamped < prev && sparkStep < lastSparkStepRef.current) {
        lastSparkStepRef.current = sparkStep;
        if (sparkStep % 2 === 0) {
          playTapSound(170 + Math.round(clamped * 2.2), 0.016);
        }
      }

      if (nextKin.activeStage !== lastStageRef.current) {
        if (nextKin.activeStage > lastStageRef.current) {
          vibrate([30, 25, 60]);
          playTapSound(nextKin.activeStage === 2 ? 395 : 535, 0.07);
          spawnSparks(cx, cy, 24, 6.8);
          if (nextKin.activeStage === 3) {
            spawnCryoBurst(cx, cy, 12, cw * 0.65);
          }
        }
        lastStageRef.current = nextKin.activeStage;
      }

      const lasersOffNow = nextKin.lasers.filter((l) => l.status === 'off').length;
      if (lasersOffNow > lastLasersOffCountRef.current) {
        lastLasersOffCountRef.current = lasersOffNow;
        vibrate([20, 14, 38]);
        playTapSound(620 + lasersOffNow * 48, 0.052);
        const ly = ch * (0.11 + (lasersOffNow - 1) * 0.095);
        spawnSparks(cx + (Math.random() - 0.5) * 140, ly, 16, 6.2, [
          '#fb7185',
          '#f43f5e',
          '#f3dda9',
          '#ffffff',
        ]);
      } else if (lasersOffNow < lastLasersOffCountRef.current) {
        lastLasersOffCountRef.current = lasersOffNow;
      }

      if (clamped >= 100 && autoFinishOn100 && !completedRef.current) {
        finishBreachSequence();
      }
    },
    [finishBreachSequence, spawnCryoBurst, spawnSparks]
  );

  // Hold-to-Advance (~2.4s forward at 41.7%/s) & Release-to-Rewind (26%/s)
  useEffect(() => {
    let rafId = 0;

    const tick = (now: number) => {
      if (!completedRef.current && !document.hidden) {
        const elapsedSec = Math.max(0, (now - phaseStartTimeRef.current) / 1000);
        if (isHoldingRef.current) {
          const nextProg = Math.min(100, phaseStartProgressRef.current + elapsedSec * 41.7);
          if (nextProg !== progressRef.current) {
            updateBreachProgress(nextProg, true);
          }
        } else if (progressRef.current > 0) {
          const nextProg = Math.max(0, phaseStartProgressRef.current - elapsedSec * 26);
          if (nextProg !== progressRef.current) {
            updateBreachProgress(nextProg, false);
          }
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [updateBreachProgress]);

  useEffect(() => {
    const releaseHold = () => {
      if (isHoldingRef.current) {
        isHoldingRef.current = false;
        setIsHolding(false);
        phaseStartTimeRef.current = performance.now();
        phaseStartProgressRef.current = progressRef.current;
      }
    };
    window.addEventListener('pointerup', releaseHold);
    window.addEventListener('pointercancel', releaseHold);
    window.addEventListener('blur', releaseHold);
    document.addEventListener('visibilitychange', releaseHold);
    return () => {
      window.removeEventListener('pointerup', releaseHold);
      window.removeEventListener('pointercancel', releaseHold);
      window.removeEventListener('blur', releaseHold);
      document.removeEventListener('visibilitychange', releaseHold);
    };
  }, []);

  // Full-Screen HTML5 Canvas Loop for Sparks & Volumetric Cryo-Mist (dt-scaled, DPR-aware)
  useEffect(() => {
    const canvas = fxCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let dpr = Math.min(2, window.devicePixelRatio || 1);
    let cw = 380;
    let ch = 700;

    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cw = canvas.parentElement?.clientWidth || 380;
      ch = canvas.parentElement?.clientHeight || 700;
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' && canvas.parentElement
        ? new ResizeObserver(resize)
        : null;
    if (resizeObserver && canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    let animId = 0;
    let lastNow = performance.now();

    const renderLoop = (now: number) => {
      if (document.hidden) {
        animId = 0;
        return;
      }

      const dtSec = Math.min(0.05, Math.max(0, (now - lastNow) / 1000));
      const step = dtSec * 60;
      lastNow = now;

      ctx.clearRect(0, 0, cw, ch);

      const currentProg = progressRef.current;
      const inCryoStage = currentProg >= 66;
      const inDoorSplit = currentProg >= 24 && currentProg < 42;
      const vaporChance = (inCryoStage ? 0.45 : inDoorSplit ? 0.3 : 0.04) * step;

      if (Math.random() < vaporChance && vaporRef.current.length < 52) {
        const spawnX = inDoorSplit
          ? cw / 2 + (Math.random() - 0.5) * 44
          : Math.random() * cw;
        const spawnY = inDoorSplit
          ? ch * (0.2 + Math.random() * 0.65)
          : ch + 18;

        vaporRef.current.push({
          x: spawnX,
          y: spawnY,
          vx: inDoorSplit ? (Math.random() - 0.5) * 1.2 : (Math.random() - 0.5) * 0.6,
          vy: -(0.7 + Math.random() * 1.4 + (currentProg / 100) * 1.1),
          radius: (inCryoStage ? 46 : 30) + Math.random() * 48,
          alpha: inCryoStage
            ? 0.09 + (currentProg / 100) * 0.1
            : 0.04 + (currentProg / 100) * 0.06,
          decay: 0.001 + Math.random() * 0.0008,
          tint: inCryoStage || inDoorSplit ? 'ice' : 'platinum',
        });
      }

      for (let i = vaporRef.current.length - 1; i >= 0; i--) {
        const puff = vaporRef.current[i];
        puff.x += puff.vx * step;
        puff.y += puff.vy * step;
        puff.radius += 0.28 * step;
        puff.alpha -= puff.decay * step;

        if (puff.alpha <= 0.002 || puff.y + puff.radius < -40) {
          vaporRef.current.splice(i, 1);
          continue;
        }

        const grad = ctx.createRadialGradient(
          puff.x,
          puff.y,
          puff.radius * 0.08,
          puff.x,
          puff.y,
          puff.radius
        );
        if (puff.tint === 'ice') {
          grad.addColorStop(0, `rgba(224, 242, 254, ${puff.alpha.toFixed(3)})`);
          grad.addColorStop(0.5, `rgba(125, 211, 252, ${(puff.alpha * 0.45).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        } else {
          grad.addColorStop(0, `rgba(226, 232, 240, ${puff.alpha.toFixed(3)})`);
          grad.addColorStop(0.55, `rgba(148, 163, 184, ${(puff.alpha * 0.35).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(148, 163, 184, 0)');
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(puff.x, puff.y, puff.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.lineCap = 'round';
      const drag = Math.pow(0.935, step);
      for (let i = sparksRef.current.length - 1; i >= 0; i--) {
        const sp = sparksRef.current[i];
        const prevX = sp.x;
        const prevY = sp.y;

        sp.x += sp.vx * step;
        sp.y += sp.vy * step;
        sp.vx *= drag;
        sp.vy = sp.vy * drag + 0.21 * step;
        sp.life += step;

        if (sp.life >= sp.maxLife) {
          sparksRef.current.splice(i, 1);
          continue;
        }

        const lifeRatio = 1 - sp.life / sp.maxLife;
        ctx.strokeStyle = sp.color;
        ctx.globalAlpha = Math.max(0, lifeRatio);
        ctx.lineWidth = sp.size * lifeRatio;

        ctx.beginPath();
        ctx.moveTo(prevX, prevY);
        ctx.lineTo(sp.x, sp.y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      animId = requestAnimationFrame(renderLoop);
    };

    const startLoop = () => {
      if (!animId && !document.hidden) {
        lastNow = performance.now();
        animId = requestAnimationFrame(renderLoop);
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        if (animId) {
          cancelAnimationFrame(animId);
          animId = 0;
        }
      } else {
        startLoop();
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    startLoop();

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      resizeObserver?.disconnect();
      if (animId) cancelAnimationFrame(animId);
    };
  }, []);

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== undefined && e.button !== 0) return;
    if (completedRef.current || isHoldingRef.current) return;
    phaseStartTimeRef.current = performance.now();
    phaseStartProgressRef.current = progressRef.current;
    isHoldingRef.current = true;
    setIsHolding(true);
    vibrate(15);
    playTapSound(240, 0.035);
  };

  const ringOffset = PROGRESS_RING_CIRC * (1 - kin.clampedProgress / 100);
  const touchIdRingOffset = TOUCH_ID_RING_CIRC * (1 - kin.clampedProgress / 100);
  const roundedPercent = Math.round(kin.clampedProgress);
  const showIdlePrompt = !isHolding && kin.clampedProgress < 2;

  return (
    <motion.div
      data-testid="safe-breach-stage"
      data-progress={kin.clampedProgress}
      initial={false}
      animate={{ opacity: isExiting ? 0 : 1 }}
      transition={{ duration: 0.34, ease: 'easeOut' }}
      className="absolute inset-0 w-full h-full overflow-hidden select-none z-30 flex flex-col justify-between bg-[#07090e]"
    >
      <div
        data-testid="vault-hold-surface"
        onPointerDown={handleStagePointerDown}
        onContextMenu={(e) => e.preventDefault()}
        className="relative flex-1 w-full h-full overflow-hidden flex items-center justify-center cursor-pointer touch-none select-none"
      >
        <VaultLasersLayer kin={kin} />
        <VaultGearsLayer kin={kin} />
        <VaultDoorLayer kin={kin} isHolding={isHolding} />

        {/* Centered Circular Progress Arc Around Vault Wheel / Core */}
        <div
          aria-hidden="true"
          style={{
            opacity: isExiting ? 0 : Math.max(0, 1 - kin.cryoRevealProgress * 1.15),
          }}
          className="pointer-events-none absolute z-20 flex items-center justify-center transition-opacity duration-200"
        >
          <svg
            viewBox="-150 -150 300 300"
            className="w-[292px] h-[292px] overflow-visible"
          >
            <defs>
              <linearGradient id="breachArcGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f3dda9" />
                <stop offset="55%" stopColor="#e6c88a" />
                <stop offset="100%" stopColor="#7dd3fc" />
              </linearGradient>
            </defs>

            {showIdlePrompt && (
              <motion.circle
                cx="0"
                cy="0"
                r={PROGRESS_RING_R + 5}
                fill="none"
                stroke="rgba(230, 200, 138, 0.36)"
                strokeWidth="1.5"
                animate={{ scale: [0.98, 1.04, 0.98], opacity: [0.22, 0.58, 0.22] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              />
            )}

            <circle
              cx="0"
              cy="0"
              r={PROGRESS_RING_R}
              fill="none"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="3.5"
            />

            {[0, 35, 70].map((pct) => {
              const deg = pct * 3.6 - 90;
              const rad = (deg * Math.PI) / 180;
              const x1 = Math.cos(rad) * (PROGRESS_RING_R - 5);
              const y1 = Math.sin(rad) * (PROGRESS_RING_R - 5);
              const x2 = Math.cos(rad) * (PROGRESS_RING_R + 5);
              const y2 = Math.sin(rad) * (PROGRESS_RING_R + 5);
              const passed = kin.clampedProgress >= pct;
              return (
                <line
                  key={pct}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={passed ? '#f3dda9' : 'rgba(255,255,255,0.24)'}
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              );
            })}

            <circle
              cx="0"
              cy="0"
              r={PROGRESS_RING_R}
              fill="none"
              stroke="url(#breachArcGrad)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={PROGRESS_RING_CIRC}
              strokeDashoffset={ringOffset}
              transform="rotate(-90)"
              style={{
                filter:
                  kin.clampedProgress > 1
                    ? 'drop-shadow(0 0 8px rgba(230,200,138,0.65))'
                    : 'none',
              }}
            />
          </svg>
        </div>

        {/* FX Canvas: Sparks & Volumetric Cryo-Mist */}
        <canvas
          ref={fxCanvasRef}
          data-testid="vault-fx-canvas"
          className="pointer-events-none absolute inset-0 w-full h-full z-30"
        />

        {/* Luminous Cryo Transition Bloom on 90-100% */}
        {kin.cryoRevealProgress > 0.15 && (
          <div
            aria-hidden="true"
            style={{
              opacity: isExiting
                ? 0
                : Math.sin(kin.cryoRevealProgress * Math.PI) * 0.62,
              backgroundImage:
                'radial-gradient(circle at 50% 45%, rgba(224,242,254,0.95) 0%, rgba(125,211,252,0.48) 46%, rgba(7,9,14,0) 78%)',
            }}
            className="pointer-events-none absolute inset-0 z-30"
          />
        )}

        {/* Bottom-Centered iOS TouchID Button + Minimal Mono Telemetry (above home indicator) */}
        <div
          style={{
            opacity: isExiting ? 0 : Math.max(0, 1 - kin.cryoRevealProgress * 1.4),
          }}
          className="absolute bottom-7 inset-x-0 z-40 flex flex-col items-center gap-2 transition-opacity duration-200 pointer-events-none"
        >
          <motion.div
            data-testid="vault-touchid-btn"
            aria-label="Удерживайте Touch ID для разблокировки сейфа"
            animate={
              showIdlePrompt
                ? { scale: [1, 1.045, 1] }
                : { scale: isHolding ? 0.93 : 1 }
            }
            transition={
              showIdlePrompt
                ? { duration: 2.1, repeat: Infinity, ease: 'easeInOut' }
                : { duration: 0.14 }
            }
            className="pointer-events-auto relative w-[64px] h-[64px] rounded-full flex items-center justify-center touch-none select-none cursor-pointer"
          >
            {/* Circular Progress Arc Wrapping TouchID Button */}
            <svg
              viewBox="-34 -34 68 68"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-full h-full overflow-visible"
            >
              <defs>
                <linearGradient id="touchIdArcGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#f3dda9" />
                  <stop offset="55%" stopColor="#e6c88a" />
                  <stop offset="100%" stopColor="#7dd3fc" />
                </linearGradient>
              </defs>

              {showIdlePrompt && (
                <motion.circle
                  cx="0"
                  cy="0"
                  r={TOUCH_ID_RING_R + 3}
                  fill="none"
                  stroke="rgba(230, 200, 138, 0.35)"
                  strokeWidth="1.2"
                  animate={{ scale: [0.97, 1.09, 0.97], opacity: [0.18, 0.55, 0.18] }}
                  transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
                />
              )}

              <circle
                cx="0"
                cy="0"
                r={TOUCH_ID_RING_R}
                fill="none"
                stroke="rgba(255,255,255,0.16)"
                strokeWidth="2.2"
              />

              <circle
                cx="0"
                cy="0"
                r={TOUCH_ID_RING_R}
                fill="none"
                stroke="url(#touchIdArcGrad)"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeDasharray={TOUCH_ID_RING_CIRC}
                strokeDashoffset={touchIdRingOffset}
                transform="rotate(-90)"
                style={{
                  filter:
                    kin.clampedProgress > 1
                      ? 'drop-shadow(0 0 6px rgba(230,200,138,0.75))'
                      : 'none',
                }}
              />
            </svg>

            {/* Dark Translucent iOS TouchID Core */}
            <div
              style={{
                backgroundColor: isHolding
                  ? 'rgba(14, 20, 32, 0.88)'
                  : 'rgba(10, 13, 21, 0.76)',
                boxShadow: isHolding
                  ? '0 0 24px rgba(230,200,138,0.32), inset 0 1px 0 rgba(243,221,169,0.35)'
                  : '0 10px 26px rgba(0,0,0,0.75), inset 0 1px 0 rgba(255,255,255,0.14)',
              }}
              className="w-[54px] h-[54px] rounded-full backdrop-blur-xl border border-white/10 flex items-center justify-center transition-all duration-150"
            >
              <Fingerprint
                className={`w-7 h-7 stroke-[1.7] transition-all duration-150 ${
                  isHolding
                    ? 'text-[#f3dda9] drop-shadow-[0_0_10px_rgba(243,221,169,0.75)]'
                    : 'text-[#e6c88a]/90 drop-shadow-[0_0_8px_rgba(230,200,138,0.4)]'
                }`}
              />
            </div>
          </motion.div>

          {/* Tiny borderless mono percentage + 3-dot stage indicator */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5">
              {([1, 2, 3] as const).map((stage) => {
                const isDone = kin.activeStage > stage || kin.clampedProgress >= 99.5;
                const isCurrent = kin.activeStage === stage && kin.clampedProgress > 0;
                return (
                  <span
                    key={stage}
                    style={{
                      width: isCurrent ? '14px' : '5px',
                      backgroundColor: isDone
                        ? '#7dd3fc'
                        : isCurrent
                        ? '#e6c88a'
                        : 'rgba(255,255,255,0.3)',
                      boxShadow: isDone
                        ? '0 0 6px rgba(125,211,252,0.8)'
                        : isCurrent
                        ? '0 0 6px rgba(230,200,138,0.7)'
                        : 'none',
                    }}
                    className="h-[5px] rounded-full transition-[width,background-color] duration-150"
                  />
                );
              })}
            </div>

            {isHolding || kin.clampedProgress >= 2 ? (
              <span className="text-[11px] font-mono font-semibold tabular-nums text-[#f3dda9]/95 tracking-wider">
                {roundedPercent}%
              </span>
            ) : (
              <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-white/55">
                TOUCH ID
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default SafeBreachStage;
