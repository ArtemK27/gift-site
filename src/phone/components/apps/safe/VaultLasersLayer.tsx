import React from 'react';
import { BreachKinematics } from './safeKinematics';

export const VaultLasersLayer: React.FC<{ kin: BreachKinematics }> = ({ kin }) => {
  const cryoGlowOpacity = Math.max(
    0,
    kin.laserLayerOpacity * (1 - kin.cryoRevealProgress * 0.85)
  );

  return (
    <div
      data-testid="vault-layer-lasers"
      style={{
        transform: `scale(${kin.laserLayerScale})`,
        opacity: kin.laserLayerOpacity,
      }}
      className="pointer-events-none absolute inset-0 overflow-hidden will-change-transform"
    >
      {/* Subtle ambient ruby-to-cryo chamber wash */}
      <div
        aria-hidden="true"
        style={{
          opacity: cryoGlowOpacity,
          backgroundImage: kin.activeLasersCount > 0
            ? 'radial-gradient(circle at 50% 45%, rgba(186,230,253,0.12) 0%, rgba(127,29,29,0.16) 58%, rgba(6,8,13,0.72) 100%)'
            : 'radial-gradient(circle at 50% 45%, rgba(186,230,253,0.22) 0%, rgba(56,189,248,0.08) 55%, rgba(6,8,13,0) 100%)',
        }}
        className="absolute inset-0 transition-opacity duration-200"
      />

      {/* Machined side laser rails */}
      <div
        aria-hidden="true"
        style={{ opacity: 1 - kin.cryoRevealProgress }}
        className="absolute inset-y-4 left-0 w-2 bg-gradient-to-r from-[#141923] to-transparent border-r border-white/[0.06]"
      />
      <div
        aria-hidden="true"
        style={{ opacity: 1 - kin.cryoRevealProgress }}
        className="absolute inset-y-4 right-0 w-2 bg-gradient-to-l from-[#141923] to-transparent border-l border-white/[0.06]"
      />

      {/* Ruby Laser Grid */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {kin.lasers.map((laser) => {
          const isOff = laser.status === 'off';
          const isGlitching = laser.status === 'glitching';

          return (
            <div
              key={laser.id}
              data-testid={`laser-beam-${laser.id}`}
              data-status={laser.status}
              style={{
                top: `${laser.yPercent}%`,
                transform: `translateY(-50%) rotate(${laser.angleDeg}deg)`,
                opacity: isOff ? Math.max(0, 1 - kin.cryoRevealProgress * 1.4) : 1,
              }}
              className="absolute -left-10 -right-10 h-7 flex items-center justify-between"
            >
              {/* Left emitter diode */}
              <div
                className={`w-6 h-4 rounded-r-md border flex items-center justify-end pr-1 transition-all duration-150 ${
                  isOff
                    ? 'bg-zinc-900/90 border-white/10'
                    : 'bg-[#2a0912] border-rose-500/70 shadow-[0_0_12px_rgba(244,63,94,0.65)]'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isOff
                      ? 'bg-zinc-700'
                      : isGlitching
                      ? 'bg-white animate-ping'
                      : 'bg-rose-400 shadow-[0_0_6px_#fb7185]'
                  }`}
                />
              </div>

              {/* Dual-core ruby laser beam */}
              <div className="relative flex-1 h-4 flex items-center">
                {/* Outer volumetric ruby halo */}
                <div
                  style={{
                    opacity: isOff ? 0 : isGlitching ? 0.55 : 0.85,
                    boxShadow: isOff
                      ? 'none'
                      : isGlitching
                      ? '0 0 22px #fb7185, 0 0 42px #e11d48'
                      : '0 0 14px #f43f5e, 0 0 30px #be123c',
                  }}
                  className={`w-full transition-all duration-100 ${
                    isOff
                      ? 'h-0 scale-y-0'
                      : isGlitching
                      ? 'h-[4px] bg-rose-400/90 animate-pulse'
                      : 'h-[3px] bg-gradient-to-r from-rose-600 via-rose-400 to-rose-600'
                  }`}
                />
                {/* Hot white-rose laser filament core */}
                {!isOff && (
                  <div
                    className={`absolute inset-x-0 h-[1.2px] ${
                      isGlitching
                        ? 'bg-white opacity-95 animate-pulse'
                        : 'bg-gradient-to-r from-rose-200/70 via-white to-rose-200/70 opacity-90'
                    }`}
                  />
                )}
              </div>

              {/* Right emitter diode */}
              <div
                className={`w-6 h-4 rounded-l-md border flex items-center justify-start pl-1 transition-all duration-150 ${
                  isOff
                    ? 'bg-zinc-900/90 border-white/10'
                    : 'bg-[#2a0912] border-rose-500/70 shadow-[0_0_12px_rgba(244,63,94,0.65)]'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isOff
                      ? 'bg-zinc-700'
                      : isGlitching
                      ? 'bg-white animate-ping'
                      : 'bg-rose-400 shadow-[0_0_6px_#fb7185]'
                  }`}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
