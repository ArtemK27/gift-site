import React, { useEffect, useRef } from 'react';

interface WeatherBlizzardCanvasProps {
  blizzardStartTimeRef: React.MutableRefObject<number | null>;
}

export const WeatherBlizzardCanvas: React.FC<WeatherBlizzardCanvasProps> = ({
  blizzardStartTimeRef,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let isDisposed = false;
    let animationFrameId = 0;
    let dpr = Math.min(2, window.devicePixelRatio || 1);
    let width = canvas.parentElement?.clientWidth || 360;
    let height = canvas.parentElement?.clientHeight || 640;

    const applySize = () => {
      if (isDisposed || !canvas.parentElement) return;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      width = canvas.parentElement.clientWidth || 360;
      height = canvas.parentElement.clientHeight || 640;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    applySize();

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' && canvas.parentElement
        ? new ResizeObserver(applySize)
        : null;
    if (resizeObserver && canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    const snowflakes = [
      ...Array.from({ length: 45 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 2.2 + 0.8,
        speedY: Math.random() * 0.9 + 0.5,
        speedX: Math.random() * 0.5 - 0.25,
        opacity: Math.random() * 0.6 + 0.3,
        swirlOffset: Math.random() * Math.PI * 2,
        isBlizzardSpecial: false,
      })),
      ...Array.from({ length: 85 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 2.4 + 0.6,
        speedY: Math.random() * 1.5 + 0.8,
        speedX: Math.random() * 1.2 - 0.6,
        opacity: Math.random() * 0.55 + 0.35,
        swirlOffset: Math.random() * Math.PI * 2,
        isBlizzardSpecial: true,
      })),
    ];

    let lastNow = performance.now();

    const drawFrame = (now: number, step: number) => {
      let intensity = 0;
      if (blizzardStartTimeRef.current !== null) {
        const elapsed = now - blizzardStartTimeRef.current;
        if (elapsed >= 0 && elapsed < 4500) {
          if (elapsed < 700) {
            intensity = elapsed / 700;
          } else if (elapsed < 3600) {
            intensity = 1.0;
          } else {
            intensity = Math.max(0, (4500 - elapsed) / 900);
          }
        } else {
          blizzardStartTimeRef.current = null;
        }
      }

      ctx.clearRect(0, 0, width, height);

      if (intensity > 0.005) {
        const maxR = Math.max(width, height) * 0.75;
        const minR = Math.min(width, height) * 0.28;
        const frostGrad = ctx.createRadialGradient(
          width / 2,
          height * 0.45,
          minR,
          width / 2,
          height * 0.45,
          maxR
        );
        frostGrad.addColorStop(0, 'rgba(210, 240, 255, 0)');
        frostGrad.addColorStop(0.55, `rgba(180, 225, 255, ${0.12 * intensity})`);
        frostGrad.addColorStop(1, `rgba(225, 248, 255, ${0.48 * intensity})`);
        ctx.fillStyle = frostGrad;
        ctx.fillRect(0, 0, width, height);

        const topGrad = ctx.createLinearGradient(0, 0, 0, 52);
        topGrad.addColorStop(0, `rgba(235, 250, 255, ${0.45 * intensity})`);
        topGrad.addColorStop(1, 'rgba(235, 250, 255, 0)');
        ctx.fillStyle = topGrad;
        ctx.fillRect(0, 0, width, 52);

        const botGrad = ctx.createLinearGradient(0, height - 70, 0, height);
        botGrad.addColorStop(0, 'rgba(235, 250, 255, 0)');
        botGrad.addColorStop(1, `rgba(235, 250, 255, ${0.55 * intensity})`);
        ctx.fillStyle = botGrad;
        ctx.fillRect(0, height - 70, width, 70);

        const leftGrad = ctx.createLinearGradient(0, 0, 36, 0);
        leftGrad.addColorStop(0, `rgba(235, 250, 255, ${0.38 * intensity})`);
        leftGrad.addColorStop(1, 'rgba(235, 250, 255, 0)');
        ctx.fillStyle = leftGrad;
        ctx.fillRect(0, 0, 36, height);

        const rightGrad = ctx.createLinearGradient(width - 36, 0, width, 0);
        rightGrad.addColorStop(0, 'rgba(235, 250, 255, 0)');
        rightGrad.addColorStop(1, `rgba(235, 250, 255, ${0.38 * intensity})`);
        ctx.fillStyle = rightGrad;
        ctx.fillRect(width - 36, 0, 36, height);
      }

      const vortexCenterX = width / 2;
      const vortexCenterY = height * 0.45;
      const nowSec = now * 0.001;

      for (const flake of snowflakes) {
        if (flake.isBlizzardSpecial && intensity < 0.01) continue;

        let currentAlpha = flake.opacity;
        if (flake.isBlizzardSpecial) {
          currentAlpha = flake.opacity * intensity;
        } else if (intensity > 0) {
          currentAlpha = Math.min(1, flake.opacity * (1 + intensity * 0.4));
        }

        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${currentAlpha})`;
        ctx.fill();

        if (step > 0) {
          if (intensity > 0.001) {
            const dx = flake.x - vortexCenterX;
            const dy = flake.y - vortexCenterY;
            const dist = Math.hypot(dx, dy) + 0.1;
            const tx = -dy / dist;
            const ty = dx / dist;
            const rx = dx / dist;
            const ry = dy / dist;

            const maxInfluenceDist = width * 0.85;
            const distFactor = Math.max(0, 1 - dist / maxInfluenceDist);
            const tangentialSpeed = (4.5 + 7.5 * distFactor) * intensity;
            const radialSpeed =
              (-1.2 + 2.0 * Math.cos(dist * 0.035 - nowSec * 3.5 + flake.swirlOffset)) *
              intensity;
            const windX = (-2.8 + Math.sin(nowSec * 2.5) * 1.6) * intensity;
            const windY = (2.2 + Math.cos(nowSec * 2.0) * 0.9) * intensity;

            const vx =
              flake.speedX * (1 - intensity * 0.5) +
              tx * tangentialSpeed +
              rx * radialSpeed +
              windX;
            const vy =
              flake.speedY * (1 + intensity * 1.5) +
              ty * tangentialSpeed +
              ry * radialSpeed +
              windY;

            flake.x += vx * step;
            flake.y += vy * step;
          } else {
            flake.x += flake.speedX * step;
            flake.y += flake.speedY * step;
          }

          if (flake.y > height + 20) {
            flake.y = -15;
            flake.x = Math.random() * width;
          } else if (flake.y < -20) {
            flake.y = height + 15;
            flake.x = Math.random() * width;
          }

          if (flake.x > width + 25) flake.x = -20;
          else if (flake.x < -25) flake.x = width + 20;
        }
      }
    };

    const render = (now: number) => {
      if (isDisposed || document.hidden) {
        animationFrameId = 0;
        return;
      }
      const dtSec = Math.min(0.05, Math.max(0, (now - lastNow) / 1000));
      lastNow = now;
      drawFrame(now, dtSec * 60);
      if (!isDisposed) {
        animationFrameId = requestAnimationFrame(render);
      }
    };

    const startLoop = () => {
      if (isDisposed) return;
      if (prefersReducedMotion) {
        drawFrame(performance.now(), 0);
        return;
      }
      if (!animationFrameId && !document.hidden) {
        lastNow = performance.now();
        animationFrameId = requestAnimationFrame(render);
      }
    };

    const onVisibilityChange = () => {
      if (isDisposed) return;
      if (document.hidden) {
        if (animationFrameId) {
          cancelAnimationFrame(animationFrameId);
          animationFrameId = 0;
        }
      } else {
        startLoop();
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    startLoop();

    return () => {
      isDisposed = true;
      document.removeEventListener('visibilitychange', onVisibilityChange);
      resizeObserver?.disconnect();
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = 0;
      }
      ctx.clearRect(0, 0, width, height);
    };
  }, [blizzardStartTimeRef]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-[25] opacity-90"
      style={{ clipPath: 'inset(0)' }}
    />
  );
};
