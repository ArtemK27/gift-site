import React, { useEffect, useRef } from 'react';
import { useSettings, WallpaperId } from '../context/SettingsContext';

interface Snowflake {
  x: number;
  y: number;
  z: number;
  size: number;
  speedY: number;
  speedX: number;
  opacity: number;
  angle: number;
  spin: number;
  swingSpeed: number;
  swingRadius: number;
  type: 'snow' | 'petal' | 'bokeh';
}

const WALLPAPER_PALETTES: Record<
  WallpaperId,
  {
    cssFallback: string;
    bgStops: [string, string, string, string];
    glow1: [string, string];
    glow2: [string, string];
    glow3: [string, string];
    snowColor: [string, string];
    bokehStops: [(opacity: number) => string, (opacity: number) => string];
    petalStops: [(opacity: number) => string, (opacity: number) => string];
    petalShadow: string;
  }
> = {
  newyear: {
    cssFallback: 'linear-gradient(180deg, #070a18 0%, #12183b 42%, #191033 72%, #060812 100%)',
    bgStops: ['#070a18', '#12183b', '#191033', '#060812'],
    glow1: ['rgba(129, 140, 248, 0.44)', 'rgba(99, 102, 241, 0.16)'],
    glow2: ['rgba(244, 63, 94, 0.36)', 'rgba(168, 85, 247, 0.13)'],
    glow3: ['rgba(56, 189, 248, 0.28)', 'rgba(56, 189, 248, 0.06)'],
    snowColor: ['255, 255, 255', '224, 242, 254'],
    bokehStops: [
      (op) => `rgba(255, 244, 214, ${Math.min(1, op * 0.95)})`,
      (op) => `rgba(255, 200, 140, ${op * 0.42})`,
    ],
    petalStops: [
      (op) => `rgba(255, 105, 145, ${Math.min(1, op)})`,
      (op) => `rgba(219, 39, 119, ${op * 0.92})`,
    ],
    petalShadow: 'rgba(255, 65, 115, 0.85)',
  },
  sangwoo: {
    cssFallback: 'linear-gradient(180deg, #21050c 0%, #4a0a1d 42%, #2f0613 72%, #0e0206 100%)',
    bgStops: ['#21050c', '#4a0a1d', '#2f0613', '#0e0206'],
    glow1: ['rgba(244, 63, 94, 0.56)', 'rgba(159, 18, 57, 0.22)'],
    glow2: ['rgba(251, 191, 36, 0.44)', 'rgba(180, 83, 9, 0.16)'],
    glow3: ['rgba(225, 29, 72, 0.34)', 'rgba(136, 19, 55, 0.09)'],
    snowColor: ['255, 248, 232', '254, 215, 170'],
    bokehStops: [
      (op) => `rgba(255, 224, 160, ${Math.min(1, op * 0.95)})`,
      (op) => `rgba(244, 63, 94, ${op * 0.45})`,
    ],
    petalStops: [
      (op) => `rgba(253, 224, 71, ${Math.min(1, op)})`,
      (op) => `rgba(225, 29, 72, ${op * 0.94})`,
    ],
    petalShadow: 'rgba(251, 191, 36, 0.88)',
  },
  sisheng: {
    cssFallback: 'linear-gradient(180deg, #04192b 0%, #0b3d5c 42%, #0e2e4f 72%, #030e1a 100%)',
    bgStops: ['#04192b', '#0b3d5c', '#0e2e4f', '#030e1a'],
    glow1: ['rgba(34, 211, 238, 0.54)', 'rgba(14, 165, 233, 0.22)'],
    glow2: ['rgba(96, 165, 250, 0.42)', 'rgba(167, 139, 250, 0.16)'],
    glow3: ['rgba(125, 211, 252, 0.32)', 'rgba(12, 74, 110, 0.09)'],
    snowColor: ['236, 254, 255', '186, 230, 253'],
    bokehStops: [
      (op) => `rgba(207, 250, 254, ${Math.min(1, op * 0.95)})`,
      (op) => `rgba(56, 189, 248, ${op * 0.45})`,
    ],
    petalStops: [
      (op) => `rgba(186, 248, 255, ${Math.min(1, op)})`,
      (op) => `rgba(56, 189, 248, ${op * 0.94})`,
    ],
    petalShadow: 'rgba(56, 189, 248, 0.88)',
  },
};

export const LiveWallpaper: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const redrawRef = useRef<(() => void) | null>(null);
  const { wallpaper } = useSettings();
  const wallpaperRef = useRef<WallpaperId>(wallpaper);
  wallpaperRef.current = wallpaper;

  useEffect(() => {
    redrawRef.current?.();
  }, [wallpaper]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const motionQuery =
      typeof window !== 'undefined' && window.matchMedia
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;
    let prefersReducedMotion = Boolean(motionQuery?.matches);

    let animationFrameId = 0;
    let dpr = Math.min(2, window.devicePixelRatio || 1);
    let width = canvas.parentElement?.clientWidth || canvas.clientWidth || 430;
    let height = canvas.parentElement?.clientHeight || canvas.clientHeight || 932;

    const particles: Snowflake[] = [];
    const count = 88;

    for (let i = 0; i < count; i++) {
      const rand = Math.random();
      let type: 'snow' | 'petal' | 'bokeh' = 'snow';
      let z = 0.45 + Math.random() * 0.95;

      if (rand < 0.17) {
        type = 'petal';
        z = 0.65 + Math.random() * 0.75;
      } else if (rand < 0.34) {
        type = 'bokeh';
        z = 0.35 + Math.random() * 0.45;
      }

      particles.push({
        type,
        x: Math.random() * width,
        y: Math.random() * height,
        z,
        size:
          type === 'petal'
            ? 4.6 + Math.random() * 4.2
            : type === 'bokeh'
            ? 8 + Math.random() * 10
            : 2 + Math.random() * 2.8,
        speedY:
          type === 'petal'
            ? 0.95 + Math.random() * 0.85
            : type === 'bokeh'
            ? 0.25 + Math.random() * 0.35
            : 0.7 + Math.random() * 1.45,
        speedX: (Math.random() - 0.5) * 0.45,
        opacity:
          type === 'petal'
            ? 0.72 + Math.random() * 0.26
            : type === 'bokeh'
            ? 0.24 + Math.random() * 0.28
            : 0.58 + Math.random() * 0.4,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.04,
        swingSpeed: 0.02 + Math.random() * 0.03,
        swingRadius: 0.55 + Math.random() * 1.5,
      });
    }

    let mouseX = width / 2;
    let mouseY = height / 2;
    let mouseSpeedX = 0;
    let lastPointerX = width / 2;

    const handlePointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      mouseSpeedX = Math.max(-18, Math.min(18, (x - lastPointerX) * 0.15));
      lastPointerX = x;
      mouseX = x;
      mouseY = y;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    let time = 0;
    let lastNow = performance.now();

    const drawFrame = (dtSec: number) => {
      // Even when Windows has "Animation effects" disabled (prefers-reduced-motion),
      // keep a gentle slow drift so particles remain alive and visible rather than frozen/blank.
      const motionScale = prefersReducedMotion ? 0.35 : 1;
      const effectiveDt = dtSec * motionScale;
      const step = effectiveDt * 60;
      time += effectiveDt;
      ctx.clearRect(0, 0, width, height);

      const palette = WALLPAPER_PALETTES[wallpaperRef.current] || WALLPAPER_PALETTES.newyear;

      const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
      bgGrad.addColorStop(0, palette.bgStops[0]);
      bgGrad.addColorStop(0.4, palette.bgStops[1]);
      bgGrad.addColorStop(0.72, palette.bgStops[2]);
      bgGrad.addColorStop(1, palette.bgStops[3]);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      const glowRadius1 = Math.max(width, height) * 0.48;
      const glow1X = width * 0.28 + Math.sin(time * 0.5) * 40;
      const glow1Y = height * 0.22 + Math.cos(time * 0.4) * 30;
      const glow1 = ctx.createRadialGradient(glow1X, glow1Y, 10, glow1X, glow1Y, glowRadius1);
      glow1.addColorStop(0, palette.glow1[0]);
      glow1.addColorStop(0.55, palette.glow1[1]);
      glow1.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow1;
      ctx.fillRect(0, 0, width, height);

      const glowRadius2 = Math.max(width, height) * 0.52;
      const glow2X = width * 0.76 + Math.cos(time * 0.6) * 50;
      const glow2Y = height * 0.68 + Math.sin(time * 0.5) * 40;
      const glow2 = ctx.createRadialGradient(glow2X, glow2Y, 10, glow2X, glow2Y, glowRadius2);
      glow2.addColorStop(0, palette.glow2[0]);
      glow2.addColorStop(0.55, palette.glow2[1]);
      glow2.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow2;
      ctx.fillRect(0, 0, width, height);

      const glowRadius3 = Math.max(width, height) * 0.42;
      const glow3X = width * 0.52 + Math.sin(time * 0.35) * 28;
      const glow3Y = height * 0.45 + Math.cos(time * 0.3) * 24;
      const glow3 = ctx.createRadialGradient(glow3X, glow3Y, 10, glow3X, glow3Y, glowRadius3);
      glow3.addColorStop(0, palette.glow3[0]);
      glow3.addColorStop(0.55, palette.glow3[1]);
      glow3.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow3;
      ctx.fillRect(0, 0, width, height);

      mouseSpeedX *= Math.pow(0.94, step);

      for (const p of particles) {
        if (step > 0) {
          const wind =
            Math.sin(time * p.swingSpeed * 60 + p.angle) * p.swingRadius + mouseSpeedX * p.z;
          p.y += p.speedY * p.z * step;
          p.x += (p.speedX * p.z + wind * 0.4) * step;
          p.angle += p.spin * step;

          const dx = p.x - mouseX;
          const dy = p.y - mouseY;
          const dist = Math.hypot(dx, dy);
          if (dist > 0.001 && dist < 80) {
            const force = (80 - dist) / 80;
            p.x += (dx / dist) * force * 1.5 * step;
            p.y += (dy / dist) * force * 1.5 * step;
          }

          if (p.y > height + 20) {
            p.y = -20;
            p.x = Math.random() * width;
          }
          if (p.x > width + 20) p.x = -20;
          if (p.x < -20) p.x = width + 20;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);

        if (p.type === 'snow') {
          const currentSize = Math.max(1.2, p.size * p.z);
          ctx.beginPath();
          ctx.arc(0, 0, currentSize, 0, Math.PI * 2);

          if (p.z > 0.9) {
            ctx.fillStyle = `rgba(${palette.snowColor[0]}, ${p.opacity})`;
            ctx.shadowColor = `rgba(${palette.snowColor[0]}, 0.9)`;
            ctx.shadowBlur = 7;
          } else {
            ctx.fillStyle = `rgba(${palette.snowColor[1]}, ${p.opacity * 0.9})`;
            ctx.shadowColor = `rgba(${palette.snowColor[1]}, 0.55)`;
            ctx.shadowBlur = 4;
          }
          ctx.fill();
        } else if (p.type === 'bokeh') {
          const orbSize = Math.max(4, p.size * p.z);
          const orbGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, orbSize);
          orbGrad.addColorStop(0, palette.bokehStops[0](p.opacity));
          orbGrad.addColorStop(0.6, palette.bokehStops[1](p.opacity));
          orbGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.fillStyle = orbGrad;
          ctx.beginPath();
          ctx.arc(0, 0, orbSize, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const petalScale = p.size * p.z;
          const wobble = Math.sin(time * 3 + p.angle) * 0.4 + 0.6;

          ctx.beginPath();
          ctx.ellipse(
            0,
            0,
            petalScale * 1.4,
            petalScale * 0.62 * wobble,
            Math.PI / 6,
            0,
            Math.PI * 2
          );

          const petalGrad = ctx.createLinearGradient(
            -petalScale,
            -petalScale,
            petalScale,
            petalScale
          );
          petalGrad.addColorStop(0, palette.petalStops[0](p.opacity));
          petalGrad.addColorStop(1, palette.petalStops[1](p.opacity));
          ctx.fillStyle = petalGrad;
          ctx.shadowColor = palette.petalShadow;
          ctx.shadowBlur = 9;
          ctx.fill();
        }

        ctx.restore();
      }
    };

    const applySize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const nextDpr = Math.min(2, window.devicePixelRatio || 1);
      const nextWidth = parent.clientWidth || 430;
      const nextHeight = parent.clientHeight || 932;
      const targetPixelWidth = Math.round(nextWidth * nextDpr);
      const targetPixelHeight = Math.round(nextHeight * nextDpr);

      const sizeChanged =
        canvas.width !== targetPixelWidth ||
        canvas.height !== targetPixelHeight ||
        dpr !== nextDpr;

      width = nextWidth;
      height = nextHeight;
      dpr = nextDpr;

      if (sizeChanged) {
        canvas.width = targetPixelWidth;
        canvas.height = targetPixelHeight;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Always paint immediately after sizing so ResizeObserver can never leave a blank transparent frame.
      drawFrame(0);
    };

    applySize();

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' && canvas.parentElement
        ? new ResizeObserver(applySize)
        : null;
    if (resizeObserver && canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    const render = (now: number) => {
      if (document.hidden) {
        animationFrameId = 0;
        return;
      }
      const dtSec = Math.min(0.05, Math.max(0, (now - lastNow) / 1000));
      lastNow = now;
      drawFrame(dtSec);
      animationFrameId = requestAnimationFrame(render);
    };

    const startLoop = () => {
      if (!animationFrameId && !document.hidden) {
        lastNow = performance.now();
        animationFrameId = requestAnimationFrame(render);
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        if (animationFrameId) {
          cancelAnimationFrame(animationFrameId);
          animationFrameId = 0;
        }
      } else {
        drawFrame(0);
        startLoop();
      }
    };

    const onMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches;
      drawFrame(0);
    };

    redrawRef.current = () => drawFrame(0);
    document.addEventListener('visibilitychange', onVisibilityChange);
    motionQuery?.addEventListener?.('change', onMotionChange);
    startLoop();

    return () => {
      redrawRef.current = null;
      document.removeEventListener('visibilitychange', onVisibilityChange);
      motionQuery?.removeEventListener?.('change', onMotionChange);
      resizeObserver?.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, []);

  const fallbackPalette = WALLPAPER_PALETTES[wallpaper] || WALLPAPER_PALETTES.newyear;

  return (
    <canvas
      ref={canvasRef}
      data-testid="live-wallpaper-canvas"
      style={{ background: fallbackPalette.cssFallback }}
      className="absolute inset-0 pointer-events-none z-0 w-full h-full"
    />
  );
};
