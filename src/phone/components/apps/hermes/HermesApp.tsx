import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, ChevronLeft, ChevronRight, HeartPulse } from 'lucide-react';
import {
  HERMES_ORDER_BAGS,
  HERMES_ORDER_TOTAL,
  HERMES_STORAGE_KEY,
  HermesActionKind,
  HermesOrderStatus,
  applyHermesAction,
  getHermesOrderViewModel,
  isValidHermesStatus,
} from './hermesData';
import { playGlitchSound, playTapSound, playUnlockSound, vibrate } from '../../../utils/haptics';

export interface HermesAppProps {
  onBack: () => void;
}

function loadStoredStatus(): HermesOrderStatus {
  if (typeof window === 'undefined' || !window.localStorage) {
    return 'in_transit';
  }
  try {
    const raw = window.localStorage.getItem(HERMES_STORAGE_KEY);
    if (!raw) return 'in_transit';
    const parsed = JSON.parse(raw);
    return isValidHermesStatus(parsed?.status) ? parsed.status : 'in_transit';
  } catch {
    return 'in_transit';
  }
}

export const HermesApp: React.FC<HermesAppProps> = ({ onBack }) => {
  const [status, setStatus] = useState<HermesOrderStatus>(loadStoredStatus);
  const [pendingAction, setPendingAction] = useState<HermesActionKind | null>(null);
  const [activeBagIdx, setActiveBagIdx] = useState(0);
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = !!useReducedMotion();

  const model = getHermesOrderViewModel(status);
  const activeBag = HERMES_ORDER_BAGS[activeBagIdx] ?? HERMES_ORDER_BAGS[0];

  useEffect(() => {
    try {
      window.localStorage.setItem(HERMES_STORAGE_KEY, JSON.stringify({ status }));
    } catch {
      // Ignore storage errors
    }
  }, [status]);

  useEffect(() => {
    const handleReset = () => {
      setStatus('in_transit');
      setPendingAction(null);
      try {
        window.localStorage.removeItem(HERMES_STORAGE_KEY);
      } catch {
        // Ignore
      }
    };
    window.addEventListener('ios18_quest_reset', handleReset);
    return () => window.removeEventListener('ios18_quest_reset', handleReset);
  }, []);

  const scrollToBag = (index: number) => {
    const el = carouselRef.current;
    if (!el) return;
    vibrate(10);
    playTapSound(520, 0.03);
    setActiveBagIdx(index);
    el.scrollTo({
      left: index * el.clientWidth,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  };

  const handleCarouselScroll = () => {
    const el = carouselRef.current;
    if (!el || el.clientWidth === 0) return;
    const nextIdx = Math.round(el.scrollLeft / el.clientWidth);
    const clamped = Math.max(0, Math.min(HERMES_ORDER_BAGS.length - 1, nextIdx));
    if (clamped !== activeBagIdx) {
      setActiveBagIdx(clamped);
    }
  };

  const handleConfirmAction = () => {
    if (!pendingAction) return;
    const nextStatus = applyHermesAction(pendingAction);
    vibrate([45, 55, 90]);
    playGlitchSound();
    setStatus(nextStatus);
    setPendingAction(null);
  };

  const handleRestoreOrder = () => {
    vibrate(20);
    playUnlockSound();
    setStatus('in_transit');
  };

  const statusDotColor =
    model.badgeTone === 'crimson'
      ? 'bg-[#ff453a]'
      : model.badgeTone === 'amber'
      ? 'bg-[#ff9f0a]'
      : 'bg-[#e86a24]';

  const statusTextColor =
    model.badgeTone === 'crimson'
      ? 'text-[#ff453a]'
      : model.badgeTone === 'amber'
      ? 'text-[#ff9f0a]'
      : 'text-[#f38b4a]';

  const progressFillColor =
    model.badgeTone === 'crimson'
      ? 'bg-[#ff453a]'
      : model.badgeTone === 'amber'
      ? 'bg-[#ff9f0a]'
      : 'bg-[#e86a24]';

  return (
    <div
      data-testid="hermes-app"
      className="relative w-full h-full flex flex-col bg-[#000000] text-white select-none z-30 overflow-hidden font-sans"
    >
      {/* Clean iOS Boutique Navigation Bar */}
      <header className="relative z-20 shrink-0 flex items-center justify-between px-4 h-[46px] bg-black/85 backdrop-blur-xl border-b border-white/[0.08]">
        <button
          type="button"
          onClick={() => {
            vibrate(15);
            playTapSound(420, 0.04);
            onBack();
          }}
          aria-label="Назад из Hermès"
          className="flex items-center gap-0.5 text-[#f38b4a] active:opacity-55 transition-opacity -ml-1.5 py-1 pr-2 cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5 stroke-[2.3]" />
          <span className="text-[15px] font-normal">Домой</span>
        </button>

        <span className="text-[13px] font-semibold tracking-[0.24em] text-white/95">
          HERMÈS
        </span>

        <span className="w-[62px] text-right text-[12px] text-white/40 tabular-nums">
          {activeBagIdx + 1} / {HERMES_ORDER_BAGS.length}
        </span>
      </header>

      {/* Scrollable Editorial Order Content */}
      <div className="relative z-10 flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y pb-12">
        {/* Full-bleed Editorial Bag Carousel (3 bags, zero borders/frames) */}
        <section aria-label="Сумки в заказе" className="relative w-full bg-[#0a0908]">
          <div
            ref={carouselRef}
            onScroll={handleCarouselScroll}
            data-testid="hermes-bag-carousel"
            className="flex w-full overflow-x-auto snap-x snap-mandatory scroll-smooth touch-pan-x touch-pan-y"
            style={{ touchAction: 'pan-x pan-y' }}
          >
            {HERMES_ORDER_BAGS.map((bag) => (
              <div
                key={bag.id}
                className="relative w-full shrink-0 snap-center h-[286px] max-h-[43vh] overflow-hidden bg-[#0e0d0c]"
              >
                <img
                  src={bag.image}
                  alt={bag.name}
                  decoding="async"
                  draggable={false}
                  style={{ objectPosition: bag.objectPosition || '50% 50%' }}
                  className={`w-full h-full object-cover transition-all duration-500 ${
                    status === 'cancelled' ? 'grayscale brightness-75' : ''
                  }`}
                />
                {/* Soft bottom dissolve into obsidian background */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black via-black/35 to-transparent"
                />
              </div>
            ))}
          </div>

          {/* Minimal Editorial Product Caption & Native Page Dots */}
          <div className="px-5 pt-3 pb-1 bg-black">
            <div className="flex items-center justify-center gap-1.5 mb-3">
              {HERMES_ORDER_BAGS.map((bag, idx) => (
                <button
                  key={bag.id}
                  type="button"
                  aria-label={`Показать ${bag.name}`}
                  onClick={() => scrollToBag(idx)}
                  className={`h-[6px] rounded-full transition-all duration-200 cursor-pointer ${
                    idx === activeBagIdx
                      ? 'w-4 bg-white'
                      : 'w-[6px] bg-white/25 hover:bg-white/45'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-baseline justify-between gap-3">
              <h1 className="text-[19px] font-semibold tracking-[-0.02em] text-white leading-snug truncate">
                {activeBag.name}
              </h1>
              <span className="text-[15px] font-medium text-white/80 tabular-nums shrink-0">
                {activeBag.price}
              </span>
            </div>
            <p className="text-[13px] text-white/50 mt-0.5 truncate">{activeBag.edition}</p>
          </div>
        </section>

        {/* Quiet Delivery Status Summary (Apple Store / Ozon style) */}
        <section className="px-5 pt-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className={`w-2 h-2 rounded-full shrink-0 ${statusDotColor}`} />
              <span
                data-testid="hermes-status-badge"
                className={`text-[14px] font-semibold tracking-tight ${statusTextColor}`}
              >
                {model.badgeText}
              </span>
            </div>
            <span className="text-[12.5px] text-white/45 tabular-nums shrink-0">
              Заказ HRM-2027
            </span>
          </div>

          <p
            data-testid="hermes-status-headline"
            className="text-[15px] text-white/90 leading-snug mt-1.5"
          >
            {model.headlineStatus}
          </p>

          {/* Clean 4-segment slim iOS progress bar */}
          <div className="grid grid-cols-4 gap-1.5 mt-3.5" aria-hidden="true">
            {[1, 2, 3, 4].map((seg) => (
              <div
                key={seg}
                className={`h-[3px] rounded-full transition-colors duration-300 ${
                  seg <= model.progressSteps ? progressFillColor : 'bg-white/[0.12]'
                }`}
              />
            ))}
          </div>
        </section>

        {/* iOS Grouped Order Details (Zero outer borders, 0.5px hairlines) */}
        <section className="px-4 mt-5">
          <div className="rounded-[14px] bg-[#1c1c1e] divide-y divide-white/[0.08] overflow-hidden">
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <span className="text-[14px] text-white/50">В заказе</span>
              <span className="text-[14px] text-white font-medium tabular-nums">
                3 сумки · {HERMES_ORDER_TOTAL}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <span className="text-[14px] text-white/50 shrink-0">Маршрут</span>
              <span className="text-[14px] text-white text-right leading-snug truncate">
                {model.routeLabel}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <span className="text-[14px] text-white/50 shrink-0">Доставка</span>
              <span className="text-[14px] text-white text-right tabular-nums">
                {model.etaLabel}
              </span>
            </div>

            {/* Calm Igor Pulse Row — integrated natively, no glowing boxes */}
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <div className="flex items-center gap-2 min-w-0">
                <HeartPulse
                  size={16}
                  className={`shrink-0 ${
                    model.igorPulseBpm >= 200 ? 'text-[#ff453a]' : 'text-[#30d158]'
                  }`}
                />
                <div className="min-w-0">
                  <div className="text-[14px] text-white/50 leading-tight">Пульс Игоря</div>
                  <div className="text-[12px] text-white/40 truncate mt-0.5">{model.igorMood}</div>
                </div>
              </div>
              <span
                data-testid="hermes-igor-bpm"
                className={`text-[15px] font-semibold tabular-nums shrink-0 ${
                  model.igorPulseBpm >= 200 ? 'text-[#ff453a]' : 'text-[#30d158]'
                }`}
              >
                {model.igorPulseBpm} BPM
              </span>
            </div>
          </div>
        </section>

        {/* Clean Vertical Delivery Timeline */}
        <section className="px-4 mt-6">
          <h2 className="px-2 mb-2 text-[13px] font-medium text-white/45">Этапы доставки</h2>

          <div className="rounded-[14px] bg-[#1c1c1e] px-4 py-4">
            <div className="space-y-4">
              {model.steps.map((step, index) => {
                const isLast = index === model.steps.length - 1;

                return (
                  <div key={step.id} className="relative flex items-start gap-3">
                    {!isLast && (
                      <span
                        aria-hidden="true"
                        className={`absolute left-[9px] top-5 bottom-[-18px] w-[1.5px] ${
                          step.state === 'done' ? 'bg-white/25' : 'bg-white/[0.09]'
                        }`}
                      />
                    )}

                    <div className="relative z-10 mt-0.5 shrink-0 w-5 h-5 flex items-center justify-center">
                      {step.state === 'done' ? (
                        <span className="w-[18px] h-[18px] rounded-full bg-[#30d158]/20 text-[#30d158] flex items-center justify-center">
                          <Check size={11} strokeWidth={3} />
                        </span>
                      ) : step.state === 'active' ? (
                        <span className="w-[18px] h-[18px] rounded-full bg-[#e86a24]/20 flex items-center justify-center">
                          <span className="w-2 h-2 rounded-full bg-[#f38b4a]" />
                        </span>
                      ) : step.state === 'alert' ? (
                        <span className="w-[18px] h-[18px] rounded-full bg-[#ff453a]/20 flex items-center justify-center">
                          <span className="w-2 h-2 rounded-full bg-[#ff453a]" />
                        </span>
                      ) : (
                        <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <span
                          className={`text-[14px] leading-snug ${
                            step.state === 'alert'
                              ? 'text-[#ff9f0a] font-medium'
                              : step.state === 'pending'
                              ? 'text-white/45 font-normal'
                              : 'text-white font-medium'
                          }`}
                        >
                          {step.title}
                        </span>
                        <span className="text-[12px] text-white/35 tabular-nums shrink-0">
                          {step.time}
                        </span>
                      </div>
                      <p className="text-[12.5px] text-white/45 leading-snug mt-0.5">
                        {step.subtitle}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Native iOS Grouped Controls for Address Change & Cancel */}
        <section className="px-4 mt-6">
          <h2 className="px-2 mb-2 text-[13px] font-medium text-white/45">
            Управление доставкой
          </h2>

          <div className="rounded-[14px] bg-[#1c1c1e] divide-y divide-white/[0.08] overflow-hidden">
            <button
              type="button"
              data-testid="hermes-redirect-btn"
              disabled={status === 'redirected_shaurma'}
              onClick={() => {
                vibrate(16);
                playTapSound(520, 0.04);
                setPendingAction('redirect_shaurma');
              }}
              className={`w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 transition-colors ${
                status === 'redirected_shaurma'
                  ? 'opacity-50 cursor-default'
                  : 'active:bg-white/[0.07] cursor-pointer'
              }`}
            >
              <div className="min-w-0">
                <div className="text-[15px] font-normal text-[#f38b4a] leading-snug">
                  {status === 'redirected_shaurma'
                    ? 'Адрес изменён на шаурмичную'
                    : 'Изменить адрес доставки'}
                </div>
                <div className="text-[12.5px] text-white/45 mt-0.5 truncate">
                  Перенаправить Rolls-Royce к «Шаурме 24/7»
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-white/30 shrink-0" />
            </button>

            <button
              type="button"
              data-testid="hermes-cancel-btn"
              disabled={status === 'cancelled'}
              onClick={() => {
                vibrate(16);
                playTapSound(420, 0.04);
                setPendingAction('cancel_order');
              }}
              className={`w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 transition-colors ${
                status === 'cancelled'
                  ? 'opacity-50 cursor-default'
                  : 'active:bg-white/[0.07] cursor-pointer'
              }`}
            >
              <div className="min-w-0">
                <div className="text-[15px] font-normal text-[#ff453a] leading-snug">
                  {status === 'cancelled' ? 'Заказ отменён' : 'Отменить заказ'}
                </div>
                <div className="text-[12.5px] text-white/45 mt-0.5 truncate">
                  Развернуть курьера обратно в Париж
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-white/30 shrink-0" />
            </button>
          </div>

          {status !== 'in_transit' && (
            <button
              type="button"
              data-testid="hermes-restore-btn"
              onClick={handleRestoreOrder}
              className="mt-3 w-full py-3.5 px-4 rounded-[14px] bg-[#1c1c1e] active:bg-white/[0.08] text-[15px] font-medium text-[#0a84ff] text-center transition-colors cursor-pointer"
            >
              Вернуть доставку в пентхаус
            </button>
          )}
        </section>
      </div>

      {/* Authentic Native iOS 18 Action Sheet sliding up from bottom */}
      <AnimatePresence>
        {pendingAction && (
          <motion.div
            data-testid="hermes-confirm-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setPendingAction(null)}
            className="absolute inset-0 z-50 bg-black/65 backdrop-blur-[2px] flex flex-col justify-end px-2.5 pb-9"
          >
            <motion.div
              initial={reducedMotion ? false : { y: '100%' }}
              animate={{ y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { y: '100%' }}
              transition={{ type: 'spring', stiffness: 420, damping: 38, mass: 0.85 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[380px] mx-auto"
            >
              {/* Action Group */}
              <div className="rounded-[14px] bg-[#2c2c2e]/95 backdrop-blur-2xl overflow-hidden divide-y divide-white/[0.11]">
                <div className="px-4 py-3.5 text-center space-y-1">
                  <h2 className="text-[13px] font-semibold text-white/85">Вы уверены?</h2>
                  <p className="text-[13px] text-white/55 leading-snug">
                    Пульс Игоря поднимется до 200 и он заплачет.{' '}
                    {pendingAction === 'redirect_shaurma'
                      ? 'Курьер на Rolls-Royce свернёт к «Шаурме 24/7» у метро.'
                      : 'Все 3 сумки Birkin улетят обратно в Париж прямо перед полуночью.'}
                  </p>
                </div>

                <button
                  type="button"
                  data-testid="hermes-confirm-yes"
                  onClick={handleConfirmAction}
                  className={`w-full h-[56px] text-[17px] font-normal active:bg-white/[0.08] transition-colors cursor-pointer ${
                    pendingAction === 'redirect_shaurma' ? 'text-[#ff9f0a]' : 'text-[#ff453a]'
                  }`}
                >
                  {pendingAction === 'redirect_shaurma'
                    ? 'Перенаправить к шаурмичной'
                    : 'Отменить заказ'}
                </button>
              </div>

              {/* Detached Cancel Button */}
              <button
                type="button"
                data-testid="hermes-confirm-no"
                onClick={() => {
                  vibrate(12);
                  playTapSound(420, 0.03);
                  setPendingAction(null);
                }}
                className="mt-2 w-full h-[56px] rounded-[14px] bg-[#2c2c2e] active:bg-[#3a3a3c] text-[17px] font-semibold text-[#0a84ff] transition-colors cursor-pointer"
              >
                Отмена
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default HermesApp;
