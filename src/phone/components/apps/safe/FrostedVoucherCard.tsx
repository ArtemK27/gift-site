import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Hand } from 'lucide-react';
import { vibrate, playScratchSound } from '../../../utils/haptics';

interface IceSpark {
  id: number;
  x: number;
  y: number;
  color: string;
}

interface FrostedVoucherCardProps {
  isScratchedOff: boolean;
  onScratchComplete: () => void;
}

const SCRATCH_COMPLETE_THRESHOLD = 55;

const BARCODE_BARS = [
  [2, 2], [6, 1], [9, 3], [14, 1], [17, 2], [21, 1], [24, 3],
  [29, 1], [32, 2], [36, 1], [39, 2], [43, 3], [48, 1], [51, 2],
  [55, 1], [58, 3], [63, 1], [66, 2], [70, 1], [73, 3], [78, 2],
  [82, 1], [85, 2],
] as const;

export const FrostedVoucherCard: React.FC<FrostedVoucherCardProps> = ({
  isScratchedOff,
  onScratchComplete,
}) => {
  const [sparks, setSparks] = useState<IceSpark[]>([]);
  const [hasStartedScratching, setHasStartedScratching] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const lastCheckTimeRef = useRef(0);
  const sparkIdRef = useRef(0);
  const initializedRef = useRef(false);
  const completedLocalRef = useRef(false);

  useEffect(() => {
    if (isScratchedOff) {
      setSparks([]);
      setHasStartedScratching(false);
      initializedRef.current = false;
      completedLocalRef.current = true;
      return;
    }

    completedLocalRef.current = false;
    setHasStartedScratching(false);

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const paintFrostLayer = () => {
      const cssWidth = canvas.parentElement?.clientWidth || 350;
      const cssHeight = canvas.parentElement?.clientHeight || 195;
      if (cssWidth <= 0 || cssHeight <= 0 || initializedRef.current) return;
      initializedRef.current = true;

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(cssWidth * dpr);
      canvas.height = Math.round(cssHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Rich crystalline frosted silver-ice metallic coat
      const baseGrad = ctx.createLinearGradient(0, 0, cssWidth, cssHeight);
      baseGrad.addColorStop(0, '#cbd5e1');
      baseGrad.addColorStop(0.24, '#eff6ff');
      baseGrad.addColorStop(0.5, '#94a3b8');
      baseGrad.addColorStop(0.76, '#e2e8f0');
      baseGrad.addColorStop(1, '#64748b');
      ctx.fillStyle = baseGrad;
      ctx.fillRect(0, 0, cssWidth, cssHeight);

      const radialFrost = ctx.createRadialGradient(
        cssWidth / 2,
        cssHeight / 2,
        cssHeight * 0.16,
        cssWidth / 2,
        cssHeight / 2,
        cssWidth * 0.72
      );
      radialFrost.addColorStop(0, 'rgba(255, 255, 255, 0.16)');
      radialFrost.addColorStop(0.6, 'rgba(224, 242, 254, 0.42)');
      radialFrost.addColorStop(1, 'rgba(255, 255, 255, 0.88)');
      ctx.fillStyle = radialFrost;
      ctx.fillRect(0, 0, cssWidth, cssHeight);

      // Subtle crystalline facets
      for (let i = 0; i < 36; i++) {
        const cx = (i * 47) % cssWidth;
        const cy = (i * 31) % cssHeight;
        const radius = 15 + (i % 5) * 9;
        ctx.fillStyle =
          i % 2 === 0 ? 'rgba(255, 255, 255, 0.2)' : 'rgba(71, 85, 105, 0.14)';
        ctx.beginPath();
        for (let side = 0; side < 6; side++) {
          const angle = (Math.PI / 3) * side + (i % 3) * 0.2;
          const px = cx + Math.cos(angle) * radius;
          const py = cy + Math.sin(angle) * radius;
          if (side === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
      }

      // Delicate edge frost dendrites
      const drawFrostBranch = (
        x: number,
        y: number,
        len: number,
        angle: number,
        depth: number
      ) => {
        if (depth <= 0 || len < 4) return;
        const x2 = x + Math.cos(angle) * len;
        const y2 = y + Math.sin(angle) * len;

        ctx.strokeStyle =
          depth === 3 ? 'rgba(255, 255, 255, 0.78)' : 'rgba(224, 242, 254, 0.5)';
        ctx.lineWidth = depth * 0.55;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        const midX = (x + x2) / 2;
        const midY = (y + y2) / 2;
        drawFrostBranch(midX, midY, len * 0.52, angle + Math.PI / 3, depth - 1);
        drawFrostBranch(midX, midY, len * 0.52, angle - Math.PI / 3, depth - 1);
      };

      const crystalSeeds = [
        { x: 16, y: 18, a: 0.58 },
        { x: cssWidth - 18, y: 22, a: 2.45 },
        { x: 22, y: cssHeight - 16, a: -0.58 },
        { x: cssWidth - 22, y: cssHeight - 18, a: -2.45 },
        { x: cssWidth * 0.25, y: 10, a: 1.25 },
        { x: cssWidth * 0.75, y: cssHeight - 10, a: -1.35 },
      ];
      for (const seed of crystalSeeds) {
        drawFrostBranch(seed.x, seed.y, 40, seed.a, 3);
      }

      // Diagonal frost sheen
      const sheenGrad = ctx.createLinearGradient(0, cssHeight, cssWidth, 0);
      sheenGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
      sheenGrad.addColorStop(0.38, 'rgba(255, 255, 255, 0.25)');
      sheenGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.52)');
      sheenGrad.addColorStop(0.62, 'rgba(255, 255, 255, 0.2)');
      sheenGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = sheenGrad;
      ctx.fillRect(0, 0, cssWidth, cssHeight);

      // Fine frost sparkle micro-grains
      for (let i = 0; i < 480; i++) {
        const rx = Math.random() * cssWidth;
        const ry = Math.random() * cssHeight;
        const r = Math.random() * 1.4 + 0.3;
        ctx.fillStyle =
          i % 3 === 0
            ? 'rgba(255, 255, 255, 0.85)'
            : i % 3 === 1
            ? 'rgba(100, 116, 139, 0.25)'
            : 'rgba(224, 242, 254, 0.72)';
        ctx.beginPath();
        ctx.arc(rx, ry, r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    paintFrostLayer();

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' && canvas.parentElement
        ? new ResizeObserver(paintFrostLayer)
        : null;
    if (resizeObserver && canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    const measureScratchProgress = () => {
      if (completedLocalRef.current) return;
      try {
        if (canvas.width <= 0 || canvas.height <= 0) return;
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const pixels = imgData.data;
        let transparentCount = 0;
        const totalSampled = pixels.length / 64;

        for (let i = 3; i < pixels.length; i += 64) {
          if (pixels[i] < 32) transparentCount++;
        }

        const percent = Math.min(100, Math.round((transparentCount / totalSampled) * 100));
        if (percent >= SCRATCH_COMPLETE_THRESHOLD) {
          completedLocalRef.current = true;
          isDrawingRef.current = false;
          setSparks([]);
          onScratchComplete();
        }
      } catch {
        // Ignore readback errors
      }
    };

    const stampSoftBrush = (px: number, py: number) => {
      const brushR = 30;
      const grad = ctx.createRadialGradient(px, py, brushR * 0.45, px, py, brushR);
      grad.addColorStop(0, 'rgba(0, 0, 0, 1)');
      grad.addColorStop(0.75, 'rgba(0, 0, 0, 0.92)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(px, py, brushR, 0, Math.PI * 2);
      ctx.fill();
    };

    const scratchAt = (clientX: number, clientY: number) => {
      if (completedLocalRef.current) return;
      const rect = canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;

      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';

      // Smoothly interpolate fast drag strokes so edges stay fluid, never scalloped
      if (lastPointRef.current) {
        const dx = x - lastPointRef.current.x;
        const dy = y - lastPointRef.current.y;
        const dist = Math.hypot(dx, dy);
        const steps = Math.max(1, Math.ceil(dist / 7));
        for (let s = 1; s <= steps; s++) {
          const t = s / steps;
          stampSoftBrush(lastPointRef.current.x + dx * t, lastPointRef.current.y + dy * t);
        }
      } else {
        stampSoftBrush(x, y);
      }

      ctx.restore();

      lastPointRef.current = { x, y };
      playScratchSound();
      vibrate(8);

      const nextId = ++sparkIdRef.current;
      if (nextId % 2 === 0) {
        const sparkColors = ['#ffffff', '#e0f2fe', '#bae6fd', '#f3dda9'];
        setSparks((prev) => [
          ...prev.slice(-10),
          { id: nextId, x, y, color: sparkColors[nextId % sparkColors.length] },
        ]);
      }

      const now = Date.now();
      if (now - lastCheckTimeRef.current > 95) {
        lastCheckTimeRef.current = now;
        measureScratchProgress();
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (completedLocalRef.current) return;
      isDrawingRef.current = true;
      setHasStartedScratching(true);
      const rect = canvas.getBoundingClientRect();
      lastPointRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      scratchAt(e.clientX, e.clientY);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDrawingRef.current) return;
      scratchAt(e.clientX, e.clientY);
    };

    const onPointerEnd = () => {
      if (isDrawingRef.current) {
        measureScratchProgress();
      }
      isDrawingRef.current = false;
      lastPointRef.current = null;
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerEnd);
    window.addEventListener('pointercancel', onPointerEnd);

    return () => {
      resizeObserver?.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerEnd);
      window.removeEventListener('pointercancel', onPointerEnd);
    };
  }, [isScratchedOff, onScratchComplete]);

  return (
    <motion.div
      data-testid="vip-scratch-card"
      animate={isScratchedOff ? { scale: [1, 1.016, 1] } : undefined}
      transition={{ duration: 0.42, ease: 'easeOut' }}
      style={{
        boxShadow:
          '0 22px 48px rgba(0,0,0,0.82), 0 0 0 1px rgba(255,255,255,0.14)',
      }}
      className="w-full relative aspect-[1.82/1] rounded-[20px] overflow-hidden bg-[#0c0e14]"
    >
      {/* Premium Black-Titanium & Platinum Holographic VIP Card Underneath */}
      <div
        className="w-full h-full px-5 py-4 flex flex-col justify-between relative overflow-hidden"
        style={{
          backgroundImage:
            'linear-gradient(135deg, #1b1f29 0%, #0e1017 45%, #151923 78%, #0a0c11 100%)',
        }}
      >
        {/* Diagonal Metallic Platinum & Champagne Foil Sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'linear-gradient(122deg, rgba(255,255,255,0) 18%, rgba(226,232,240,0.08) 38%, rgba(243,221,169,0.12) 48%, rgba(186,230,253,0.08) 58%, rgba(255,255,255,0) 76%)',
          }}
        />

        {/* Subtle Architectural Hairline Ring Accent */}
        <svg
          viewBox="0 0 200 200"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 w-48 h-48 opacity-15"
        >
          <circle cx="100" cy="100" r="88" stroke="#e2e8f0" strokeWidth="1" />
          <circle
            cx="100"
            cy="100"
            r="68"
            stroke="#e6c88a"
            strokeWidth="1"
            strokeDasharray="4 6"
          />
          <circle cx="100" cy="100" r="46" stroke="#bae6fd" strokeWidth="0.8" />
        </svg>

        {/* Top Specular Edge Highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[20px]"
          style={{
            boxShadow:
              'inset 0 1px 0 rgba(255,255,255,0.24), inset 0 -1px 0 rgba(255,255,255,0.06)',
          }}
        />

        {/* Card Top Row: Warm Champagne-Gold Foil Chip & VIP Pass Wordmark */}
        <div className="relative z-10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <svg
              viewBox="0 0 36 25"
              fill="none"
              className="w-8 h-[22px] shrink-0 drop-shadow-[0_2px_6px_rgba(230,200,138,0.25)]"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="vipGoldChipFill" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#f5e1b0" />
                  <stop offset="48%" stopColor="#cfa760" />
                  <stop offset="100%" stopColor="#8d6e35" />
                </linearGradient>
              </defs>
              <rect
                x="0.75"
                y="0.75"
                width="34.5"
                height="23.5"
                rx="4.5"
                fill="url(#vipGoldChipFill)"
                stroke="#fae8be"
                strokeOpacity="0.65"
                strokeWidth="1"
              />
              <path
                d="M12 1V24M24 1V24M1 9H12M24 9H35M1 16H12M24 16H35M12 12.5H24"
                stroke="#2a2112"
                strokeOpacity="0.6"
                strokeWidth="1"
              />
            </svg>

            <span className="text-[11px] font-mono font-semibold tracking-[0.2em] text-[#f0d8a2] uppercase">
              NY 2027 • VIP PASS
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 text-[10px] font-mono tracking-[0.14em] text-zinc-200 uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
            ACTIVE
          </span>
        </div>

        {/* Card Center: High-Contrast Refined Title */}
        <div className="relative z-10 my-auto">
          <div className="text-[21px] font-bold tracking-[-0.02em] text-white leading-tight">
            Секретный подарок
          </div>
          <div className="text-[13px] text-zinc-300 mt-1 font-normal">
            Выбери любой сертификат ниже
          </div>
        </div>

        {/* Card Bottom Row: Uniform Crisp Serial Number & Sleek Barcode */}
        <div className="relative z-10 flex items-end justify-between border-t border-white/10 pt-2.5">
          <span className="text-[12px] font-mono font-semibold tracking-[0.14em] text-zinc-100 tabular-nums">
            № 2027-NY-VIP
          </span>

          <svg
            viewBox="0 0 88 18"
            fill="none"
            className="w-[74px] h-4 shrink-0 opacity-80"
            aria-hidden="true"
          >
            {BARCODE_BARS.map(([x, w], idx) => (
              <rect
                key={idx}
                x={x}
                y="1"
                width={w}
                height="16"
                fill="#e2e8f0"
                fillOpacity={idx % 3 === 0 ? '0.94' : '0.62'}
              />
            ))}
          </svg>
        </div>

        {/* Interactive Scratch-Off Frost Canvas */}
        <AnimatePresence>
          {!isScratchedOff && (
            <motion.canvas
              ref={canvasRef}
              exit={{ opacity: 0, scale: 1.03, filter: 'blur(6px)' }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              className="absolute inset-0 w-full h-full z-20 cursor-crosshair touch-none"
            />
          )}
        </AnimatePresence>

        {/* Explicit High-Contrast Interactive Scratch Hint Pill (Fades on First Touch) */}
        <AnimatePresence>
          {!isScratchedOff && !hasStartedScratching && (
            <motion.div
              data-testid="scratch-hint-pill"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.24, ease: 'easeOut' }}
              className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center overflow-hidden"
            >
              {/* Gentle diagonal shimmer sweeping across the frost */}
              <motion.div
                aria-hidden="true"
                initial={{ x: '-130%' }}
                animate={{ x: '230%' }}
                transition={{
                  duration: 2.6,
                  repeat: Infinity,
                  repeatDelay: 1.2,
                  ease: 'easeInOut',
                }}
                style={{
                  backgroundImage:
                    'linear-gradient(110deg, transparent 20%, rgba(255,255,255,0.45) 50%, transparent 80%)',
                }}
                className="absolute inset-y-0 w-1/2"
              />

              {/* Solid Deep Obsidian Glass Pill — Razor-Sharp Contrast Over Silver Frost */}
              <div
                style={{
                  backgroundColor: 'rgba(8, 10, 16, 0.9)',
                  boxShadow:
                    '0 14px 32px rgba(0,0,0,0.52), inset 0 1px 0 rgba(255,255,255,0.22)',
                }}
                className="relative px-4 py-2.5 rounded-full backdrop-blur-md border border-white/25 flex items-center gap-2.5"
              >
                <motion.span
                  animate={{ x: [-3, 4, -3] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                  className="text-sky-300 flex items-center"
                >
                  <Hand className="w-4 h-4 stroke-[2.1]" />
                </motion.span>
                <span className="text-[12px] font-semibold tracking-[-0.01em] text-white">
                  Сотри иней пальцем
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tactile Ice Crystal Sparks */}
        <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
          {sparks.map((sp) => (
            <motion.span
              key={sp.id}
              initial={{ opacity: 1, scale: 1, x: sp.x, y: sp.y }}
              animate={{
                opacity: 0,
                scale: 0,
                x: sp.x + (sp.id % 2 === 0 ? 1 : -1) * 18,
                y: sp.y + 14,
              }}
              transition={{ duration: 0.38, ease: 'easeOut' }}
              onAnimationComplete={() =>
                setSparks((prev) => prev.filter((item) => item.id !== sp.id))
              }
              style={{ backgroundColor: sp.color }}
              className="absolute w-2 h-2 rounded-full shadow-[0_0_8px_#e2e8f0]"
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
};
