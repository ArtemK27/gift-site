import React from 'react';
import { Smartphone, Sparkles, ArrowRight, LayoutGrid } from 'lucide-react';

export interface IntroStubProps {
  /** Exact Stage 1 -> Stage 2 completion callback matching gift-site2/src/intro/IntroExperience.tsx */
  onComplete: () => void;
  /** Optional dev shortcut to jump straight to Phone HomeScreen (skips LockScreen) */
  onQuickHome?: () => void;
}

/**
 * Lightweight Stage 1 placeholder while the real intro is developed in `../gift-site2`.
 * Mirrors the `IntroExperience` contract (`onComplete`) so both stages plug together cleanly.
 */
export const IntroStub: React.FC<IntroStubProps> = ({ onComplete, onQuickHome }) => {
  return (
    <main
      data-scene="intro-stub"
      className="min-h-[100dvh] w-full flex items-center justify-center bg-[#06080f] text-[#f3f4f6] px-5 py-8 relative overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 18%, rgba(56,189,248,0.16) 0%, rgba(15,23,42,0.45) 45%, rgba(6,8,15,1) 82%)',
        }}
      />

      <section className="relative z-10 w-full max-w-[380px] rounded-[30px] border border-white/12 bg-white/[0.04] backdrop-blur-2xl p-6 shadow-[0_24px_64px_rgba(0,0,0,0.65)] space-y-6">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-400/10 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-sky-300">
            <Sparkles className="w-3 h-3" />
            STAGE 1 STUB
          </span>
          <span className="font-mono text-[11px] text-zinc-500">gift-site2 → phone</span>
        </div>

        <div className="space-y-2.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-500/20 to-indigo-500/20 border border-white/15 flex items-center justify-center text-sky-300">
            <Smartphone className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Заглушка начального экрана
          </h1>
          <p className="text-sm text-zinc-400 leading-relaxed">
            Начальный экран (Этап 1) разрабатывается отдельно в{' '}
            <code className="text-sky-300 font-mono text-xs">..\gift-site2</code>. Старая версия
            сохранена в <code className="text-zinc-300 font-mono text-xs">_archive/old-intro/</code>
            .
          </p>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            data-testid="intro-stub-start-btn"
            onClick={onComplete}
            className="w-full min-h-[50px] rounded-2xl bg-white hover:bg-zinc-200 active:scale-[0.98] text-black font-semibold text-sm px-5 py-3 flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer"
          >
            <span>Перейти к телефону (Этап 2)</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {onQuickHome && (
            <button
              type="button"
              data-testid="intro-stub-home-btn"
              onClick={onQuickHome}
              className="w-full min-h-[44px] rounded-2xl bg-white/[0.06] hover:bg-white/[0.11] active:scale-[0.98] border border-white/12 text-zinc-200 font-medium text-xs px-4 py-2.5 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <LayoutGrid className="w-3.5 h-3.5 text-zinc-400" />
              <span>Сразу на рабочий стол (минуя LockScreen)</span>
            </button>
          )}
        </div>

        <div className="pt-3 border-t border-white/10 text-[11px] font-mono text-zinc-500 space-y-1">
          <div>Контракт склейки:</div>
          <div className="text-zinc-400">
            IntroExperience.onComplete() → &lt;PhoneExperience onReplayIntro /&gt;
          </div>
        </div>
      </section>
    </main>
  );
};

export default IntroStub;
