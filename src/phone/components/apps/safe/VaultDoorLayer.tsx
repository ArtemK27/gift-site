import React from 'react';
import { BreachKinematics } from './safeKinematics';

const CornerHexBolt: React.FC = () => (
  <div
    style={{
      backgroundImage:
        'radial-gradient(circle at 32% 28%, #64748b 0%, #242d3b 58%, #0a0d13 100%)',
      boxShadow:
        '0 4px 10px rgba(0,0,0,0.85), inset 0 1px 1px rgba(255,255,255,0.34), inset 0 -1px 2px rgba(0,0,0,0.9)',
    }}
    className="w-6 h-6 rounded-full border border-black/80 flex items-center justify-center"
  >
    <div
      className="w-2.5 h-2.5 rounded-full bg-[#0e1219] border border-slate-300/20"
      style={{ boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.9)' }}
    />
  </div>
);

interface VaultDoorLayerProps {
  kin: BreachKinematics;
  isHolding?: boolean;
}

export const VaultDoorLayer: React.FC<VaultDoorLayerProps> = ({ kin, isHolding = false }) => {
  const crackWidthPx = Math.max(2, kin.doorSplitProgress * 44);

  return (
    <div
      data-testid="vault-layer-outer-door"
      className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
    >
      {/* Cold Cryo-Light Bloom Radiating Through the Opening Seam */}
      {kin.seamGlowIntensity > 0.01 && (
        <div
          aria-hidden="true"
          style={{
            opacity: Math.min(1, kin.seamGlowIntensity),
          }}
          className="absolute inset-y-0 left-1/2 -translate-x-1/2 z-10 flex items-center justify-center pointer-events-none"
        >
          <div
            style={{
              width: `${crackWidthPx + 96}px`,
              backgroundImage:
                'linear-gradient(90deg, rgba(56,189,248,0) 0%, rgba(125,211,252,0.22) 32%, rgba(224,242,254,0.85) 50%, rgba(125,211,252,0.22) 68%, rgba(56,189,248,0) 100%)',
              filter: 'blur(10px)',
            }}
            className="h-full"
          />
          <div
            style={{
              width: `${Math.max(2, kin.doorSplitProgress * 10)}px`,
              backgroundImage:
                'linear-gradient(180deg, rgba(186,230,253,0.2) 0%, rgba(255,255,255,0.95) 50%, rgba(186,230,253,0.2) 100%)',
              boxShadow: '0 0 24px rgba(186,230,253,0.9), 0 0 48px rgba(56,189,248,0.6)',
            }}
            className="absolute inset-y-6"
          />
        </div>
      )}

      {/* Left Brushed Obsidian-Titanium Blast Door */}
      <div
        data-testid="titanium-door-left"
        style={{
          transform: `translateX(${-kin.doorSplitProgress * 114}%)`,
          backgroundImage:
            'linear-gradient(155deg, #222936 0%, #151a24 44%, #0d1118 100%)',
          boxShadow:
            kin.seamGlowIntensity > 0.05
              ? `inset -2px 0 0 rgba(186,230,253,${(0.35 + kin.seamGlowIntensity * 0.5).toFixed(2)}), inset -12px 0 24px rgba(56,189,248,${(kin.seamGlowIntensity * 0.25).toFixed(2)}), 18px 0 40px rgba(0,0,0,0.94)`
              : 'inset -1px 0 0 rgba(255,255,255,0.14), inset -8px 0 18px rgba(0,0,0,0.88), 18px 0 40px rgba(0,0,0,0.94)',
        }}
        className="relative w-1/2 h-full p-3 flex flex-col justify-between will-change-transform z-10"
      >
        {/* Subtle directional specular sheen across brushed metal */}
        <div
          className="pointer-events-none absolute inset-0 opacity-35"
          style={{
            backgroundImage:
              'linear-gradient(118deg, transparent 22%, rgba(255,255,255,0.08) 46%, rgba(255,255,255,0.02) 56%, transparent 78%)',
          }}
        />

        {/* Recessed Armor Plate */}
        <div
          style={{
            backgroundImage:
              'linear-gradient(165deg, #1b222e 0%, #11161f 58%, #0a0d13 100%)',
            boxShadow:
              'inset 1px 1px 0 rgba(226,232,240,0.16), inset 0 -2px 10px rgba(0,0,0,0.9), 0 0 0 1.5px #07090e',
          }}
          className="relative w-full h-full rounded-l-[22px] p-4 flex flex-col justify-between overflow-hidden"
        >
          <CornerHexBolt />
          {/* Precision vertical milled groove */}
          <div className="pointer-events-none absolute top-14 bottom-14 left-5 w-[1px] bg-gradient-to-b from-transparent via-white/10 to-transparent" />
          <CornerHexBolt />
        </div>
      </div>

      {/* Right Brushed Obsidian-Titanium Blast Door */}
      <div
        data-testid="titanium-door-right"
        style={{
          transform: `translateX(${kin.doorSplitProgress * 114}%)`,
          backgroundImage:
            'linear-gradient(205deg, #222936 0%, #151a24 44%, #0d1118 100%)',
          boxShadow:
            kin.seamGlowIntensity > 0.05
              ? `inset 2px 0 0 rgba(186,230,253,${(0.35 + kin.seamGlowIntensity * 0.5).toFixed(2)}), inset 12px 0 24px rgba(56,189,248,${(kin.seamGlowIntensity * 0.25).toFixed(2)}), -18px 0 40px rgba(0,0,0,0.94)`
              : 'inset 1px 0 0 rgba(255,255,255,0.14), inset 8px 0 18px rgba(0,0,0,0.88), -18px 0 40px rgba(0,0,0,0.94)',
        }}
        className="relative w-1/2 h-full p-3 flex flex-col justify-between will-change-transform z-10"
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-35"
          style={{
            backgroundImage:
              'linear-gradient(242deg, transparent 22%, rgba(255,255,255,0.08) 46%, rgba(255,255,255,0.02) 56%, transparent 78%)',
          }}
        />

        <div
          style={{
            backgroundImage:
              'linear-gradient(195deg, #1b222e 0%, #11161f 58%, #0a0d13 100%)',
            boxShadow:
              'inset -1px 1px 0 rgba(226,232,240,0.14), inset 0 -2px 10px rgba(0,0,0,0.9), 0 0 0 1.5px #07090e',
          }}
          className="relative w-full h-full rounded-r-[22px] p-4 flex flex-col justify-between items-end overflow-hidden"
        >
          <CornerHexBolt />
          <div className="pointer-events-none absolute top-14 bottom-14 right-5 w-[1px] bg-gradient-to-b from-transparent via-white/10 to-transparent" />
          <CornerHexBolt />
        </div>
      </div>

      {/* Heavy 6-Spoke Obsidian & Champagne-Gold Vault Wheel */}
      <div
        data-testid="titanium-vault-wheel"
        style={{
          transform: `translateX(${-kin.doorSplitProgress * 235}px) scale(${(
            (1 - kin.doorSplitProgress * 0.12) *
            (isHolding && kin.doorSplitProgress < 0.05 ? 0.965 : 1)
          ).toFixed(3)})`,
          opacity: 1 - kin.doorSplitProgress,
        }}
        className="absolute z-20 flex items-center justify-center will-change-transform transition-transform duration-150"
      >
        <svg
          viewBox="-145 -145 290 290"
          className="w-[248px] h-[248px] overflow-visible drop-shadow-[0_24px_36px_rgba(0,0,0,0.92)]"
        >
          <defs>
            <linearGradient id="spokeCylinderGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0d1118" />
              <stop offset="28%" stopColor="#475569" />
              <stop offset="50%" stopColor="#cbd5e1" />
              <stop offset="76%" stopColor="#242e3e" />
              <stop offset="100%" stopColor="#090c12" />
            </linearGradient>
            <linearGradient id="handleSteelGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0f141d" />
              <stop offset="22%" stopColor="#3c495c" />
              <stop offset="48%" stopColor="#e2e8f0" />
              <stop offset="76%" stopColor="#252f3f" />
              <stop offset="100%" stopColor="#0a0e15" />
            </linearGradient>
            <linearGradient id="handleChampagneGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#211910" />
              <stop offset="25%" stopColor="#8d7244" />
              <stop offset="50%" stopColor="#f3dda9" />
              <stop offset="76%" stopColor="#5c4727" />
              <stop offset="100%" stopColor="#16110b" />
            </linearGradient>
            <radialGradient id="wheelRimTorusGrad" cx="42%" cy="38%" r="60%">
              <stop offset="65%" stopColor="#10151e" />
              <stop offset="78%" stopColor="#64748b" />
              <stop offset="86%" stopColor="#e2e8f0" />
              <stop offset="93%" stopColor="#242e3d" />
              <stop offset="100%" stopColor="#090c12" />
            </radialGradient>
            <linearGradient id="centerCapBevelGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#e2e8f0" />
              <stop offset="32%" stopColor="#475569" />
              <stop offset="68%" stopColor="#171d28" />
              <stop offset="100%" stopColor="#94a3b8" />
            </linearGradient>
          </defs>

          {/* Subtle recessed mounting plate behind wheel */}
          <circle
            cx="0"
            cy="0"
            r="84"
            fill="rgba(7,10,16,0.72)"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="1.5"
          />
          <circle
            cx="0"
            cy="0"
            r="78"
            fill="none"
            stroke="rgba(230,200,138,0.16)"
            strokeWidth="1"
            strokeDasharray="3 7"
          />

          {/* Dynamic kinetic spin aura while turning */}
          {kin.wheelSpinIntensity > 0.02 && (
            <g opacity={kin.wheelSpinIntensity}>
              <circle
                cx="0"
                cy="0"
                r="98"
                fill="none"
                stroke="rgba(230, 200, 138, 0.24)"
                strokeWidth="10"
                strokeDasharray="48 56"
                transform={`rotate(${kin.wheelRotationDeg * 0.85})`}
              />
              <circle
                cx="0"
                cy="0"
                r="90"
                fill="none"
                stroke="rgba(186, 230, 253, 0.22)"
                strokeWidth="5"
                strokeDasharray="60 40"
                transform={`rotate(${-kin.wheelRotationDeg * 0.6})`}
              />
            </g>
          )}

          {/* Grounded offset wheel shadow */}
          <circle
            cx="4"
            cy="12"
            r="60"
            fill="none"
            stroke="rgba(0,0,0,0.6)"
            strokeWidth="16"
          />

          {/* Rotating 6-Spoke Vault Wheel */}
          <g transform={`rotate(${kin.wheelRotationDeg})`}>
            {[0, 60, 120, 180, 240, 300].map((angle) => {
              const isMasterSpoke = angle === 0 || angle === 180;
              return (
                <g key={angle} transform={`rotate(${angle})`}>
                  <rect
                    x="-4.5"
                    y="-58"
                    width="9"
                    height="58"
                    rx="2"
                    fill="url(#spokeCylinderGrad)"
                    stroke="#07090e"
                    strokeWidth="1.2"
                  />
                  <rect
                    x="-5.5"
                    y="-74"
                    width="11"
                    height="12"
                    rx="2"
                    fill={isMasterSpoke ? 'url(#handleChampagneGrad)' : 'url(#spokeCylinderGrad)'}
                    stroke="#07090e"
                    strokeWidth="1.2"
                  />
                  <rect
                    x="-8"
                    y="-105"
                    width="16"
                    height="32"
                    rx="4.5"
                    fill={isMasterSpoke ? 'url(#handleChampagneGrad)' : 'url(#handleSteelGrad)'}
                    stroke="#07090e"
                    strokeWidth="1.4"
                  />
                  <line
                    x1="-5"
                    y1="-102"
                    x2="5"
                    y2="-102"
                    stroke="rgba(255,255,255,0.5)"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                </g>
              );
            })}

            <circle cx="0" cy="0" r="58" fill="none" stroke="#07090e" strokeWidth="16" />
            <circle
              cx="0"
              cy="0"
              r="58"
              fill="none"
              stroke="url(#wheelRimTorusGrad)"
              strokeWidth="13"
            />
            <circle
              cx="0"
              cy="0"
              r="63.5"
              fill="none"
              stroke="rgba(226,232,240,0.34)"
              strokeWidth="1"
            />
            <circle
              cx="0"
              cy="0"
              r="52.5"
              fill="none"
              stroke="rgba(226,232,240,0.22)"
              strokeWidth="1"
            />

            {/* Master top alignment pip */}
            <circle cx="0" cy="-58" r="2.6" fill="#e6c88a" stroke="#090c12" strokeWidth="1" />

            {/* Central Lock Cap */}
            <circle cx="0" cy="0" r="23" fill="#0d121b" stroke="#06080d" strokeWidth="3" />
            <circle
              cx="0"
              cy="0"
              r="19.5"
              fill="url(#centerCapBevelGrad)"
              stroke="rgba(241,245,249,0.45)"
              strokeWidth="1"
            />
            <circle
              cx="0"
              cy="0"
              r="10"
              fill="#0b0f17"
              stroke="rgba(230,200,138,0.55)"
              strokeWidth="1.2"
            />
            <circle cx="0" cy="0" r="3.2" fill="#e6c88a" />
          </g>
        </svg>
      </div>
    </div>
  );
};
