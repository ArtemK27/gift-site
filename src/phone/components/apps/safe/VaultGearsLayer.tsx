import React from 'react';
import { BreachKinematics, GEAR_PATHS_BY_ID, GearState } from './safeKinematics';

const HUB_BOLT_ANGLES = [0, 60, 120, 180, 240, 300] as const;

const GearNode: React.FC<{ gear: GearState; aligned: boolean }> = ({ gear, aligned }) => {
  const normLen = Math.hypot(gear.cx, gear.cy) || 1;
  const dirX = gear.cx === 0 ? 0 : gear.cx / normLen;
  const dirY = gear.cy === 0 ? -1 : gear.cy / normLen;
  const tx = gear.cx + dirX * gear.outwardOffsetPx;
  const ty = gear.cy + dirY * gear.outwardOffsetPx;

  const toothDepth = gear.plane === 'back' ? 12 : gear.plane === 'mid' ? 10 : 7;
  const gearPath = GEAR_PATHS_BY_ID[gear.id];

  const fillGrad =
    gear.plane === 'back'
      ? 'url(#gearBackObsidianGrad)'
      : gear.accent === 'bronze'
      ? 'url(#gearChampagneGoldGrad)'
      : 'url(#gearPlatinumSteelGrad)';

  const rimStroke =
    gear.plane === 'back'
      ? '#263042'
      : gear.accent === 'bronze'
      ? aligned
        ? '#f5dfaa'
        : '#c9a66b'
      : '#94a3b8';

  const isSmallPinion = gear.radius <= 42;
  const useRadialSpokes = !isSmallPinion && gear.id % 2 === 1;
  const holeCount = isSmallPinion ? 3 : gear.radius >= 85 ? 7 : gear.id % 3 === 0 ? 6 : 5;
  const holeRingR = gear.radius * (isSmallPinion ? 0.46 : 0.52);
  const holeR = gear.radius * (isSmallPinion ? 0.1 : 0.135);
  const spokeCount = gear.radius >= 92 ? 6 : 5;

  return (
    <g
      data-testid={`clockwork-gear-${gear.id}`}
      transform={`translate(${tx.toFixed(1)}, ${ty.toFixed(1)}) rotate(${gear.rotationDeg})`}
    >
      {/* Offset depth shadow */}
      <circle
        cx="3"
        cy="7"
        r={gear.radius - toothDepth * 0.35}
        fill="rgba(0,0,0,0.52)"
      />

      <path
        d={gearPath}
        fill={fillGrad}
        stroke="#07090e"
        strokeWidth={gear.plane === 'back' ? '2.2' : '2.8'}
        strokeLinejoin="round"
      />

      {/* Precision chamfer highlight ring */}
      <circle
        cx="0"
        cy="0"
        r={gear.radius - toothDepth - 1.8}
        fill="none"
        stroke={rimStroke}
        strokeWidth="1.6"
        strokeOpacity={gear.plane === 'back' ? '0.32' : '0.72'}
      />

      <circle
        cx="0"
        cy="0"
        r={gear.radius - toothDepth - 6}
        fill={gear.plane === 'back' ? '#080b10' : '#0f141d'}
        stroke="#06080c"
        strokeWidth="2.4"
      />

      <circle
        cx="0"
        cy="0"
        r={gear.radius * 0.66}
        fill="none"
        stroke="rgba(226,232,240,0.14)"
        strokeWidth="1.1"
      />
      <circle
        cx="0"
        cy="0"
        r={gear.radius * 0.38}
        fill="none"
        stroke={gear.accent === 'bronze' ? 'rgba(230,200,138,0.22)' : 'rgba(226,232,240,0.16)'}
        strokeWidth="1.1"
      />

      {useRadialSpokes ? (
        <>
          <circle
            cx="0"
            cy="0"
            r={gear.radius * 0.62}
            fill="#06080c"
            stroke="#040609"
            strokeWidth="2"
          />
          {Array.from({ length: spokeCount }).map((_, idx) => {
            const deg = (idx * 360) / spokeCount;
            return (
              <rect
                key={idx}
                x={-gear.radius * 0.08}
                y={-gear.radius * 0.66}
                width={gear.radius * 0.16}
                height={gear.radius * 1.32}
                rx={3}
                fill={fillGrad}
                stroke="#070a0f"
                strokeWidth="1.5"
                transform={`rotate(${deg})`}
              />
            );
          })}
        </>
      ) : (
        Array.from({ length: holeCount }).map((_, idx) => {
          const a = (idx * Math.PI * 2) / holeCount;
          const hx = Math.cos(a) * holeRingR;
          const hy = Math.sin(a) * holeRingR;
          return (
            <g key={idx}>
              <circle cx={hx} cy={hy} r={holeR} fill="#06080c" stroke="#040609" strokeWidth="2" />
              <circle
                cx={hx}
                cy={hy}
                r={holeR + 1.4}
                fill="none"
                stroke="rgba(203,213,225,0.26)"
                strokeWidth="0.9"
              />
            </g>
          );
        })
      )}

      {/* Center Hub */}
      <circle
        cx="0"
        cy="0"
        r={gear.radius * 0.28}
        fill="url(#gearHubPlatinumGrad)"
        stroke="#070a0f"
        strokeWidth="2.4"
      />

      {HUB_BOLT_ANGLES.map((bDeg) => {
        const br = gear.radius * 0.2;
        return (
          <circle
            key={bDeg}
            cx={Math.cos((bDeg * Math.PI) / 180) * br}
            cy={Math.sin((bDeg * Math.PI) / 180) * br}
            r={isSmallPinion ? '1.4' : '2'}
            fill={gear.accent === 'bronze' ? '#ecd49c' : '#cbd5e1'}
            stroke="#070a0f"
            strokeWidth="0.9"
          />
        );
      })}

      {/* Center Jewel / Pin */}
      <circle
        cx="0"
        cy="0"
        r={gear.radius * 0.11}
        fill={gear.accent === 'bronze' ? '#e6c88a' : '#94a3b8'}
        stroke="#070a0f"
        strokeWidth="1.8"
      />
    </g>
  );
};

export const VaultGearsLayer: React.FC<{ kin: BreachKinematics }> = ({ kin }) => {
  return (
    <div
      data-testid="vault-layer-gears"
      style={{
        transform: `scale(${kin.gearLayerScale})`,
        opacity: kin.gearLayerOpacity,
      }}
      className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden will-change-transform"
    >
      {/* Deep metallic chamber backdrop with warm champagne & cool steel specular lighting */}
      <div
        style={{
          opacity: 1 - kin.gearSplitProgress,
          backgroundImage: kin.gearsAligned
            ? 'radial-gradient(circle at 50% 48%, rgba(230,200,138,0.16) 0%, #111621 48%, #06080d 100%)'
            : 'radial-gradient(circle at 50% 48%, #1a2232 0%, #0d121b 55%, #05070b 100%)',
        }}
        className="absolute inset-0 transition-colors duration-200"
      />

      <svg
        viewBox="-200 -260 400 520"
        className="relative z-10 w-full h-full max-w-[420px] overflow-visible"
      >
        <defs>
          <linearGradient id="gearBackObsidianGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#232c3d" />
            <stop offset="50%" stopColor="#141a25" />
            <stop offset="100%" stopColor="#090c12" />
          </linearGradient>
          <linearGradient id="gearPlatinumSteelGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8fa1b8" />
            <stop offset="28%" stopColor="#465368" />
            <stop offset="55%" stopColor="#212937" />
            <stop offset="82%" stopColor="#63748c" />
            <stop offset="100%" stopColor="#161c26" />
          </linearGradient>
          <linearGradient id="gearChampagneGoldGrad" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#352a1b" />
            <stop offset="30%" stopColor="#9d7f4d" />
            <stop offset="52%" stopColor="#f0d79e" />
            <stop offset="76%" stopColor="#6d5632" />
            <stop offset="100%" stopColor="#211a11" />
          </linearGradient>
          <radialGradient id="gearHubPlatinumGrad" cx="34%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#94a3b8" />
            <stop offset="52%" stopColor="#313c4f" />
            <stop offset="100%" stopColor="#0e131c" />
          </radialGradient>
        </defs>

        {kin.gears
          .filter((g) => g.plane === 'back')
          .map((g) => (
            <GearNode key={g.id} gear={g} aligned={kin.gearsAligned} />
          ))}
        {kin.gears
          .filter((g) => g.plane === 'mid')
          .map((g) => (
            <GearNode key={g.id} gear={g} aligned={kin.gearsAligned} />
          ))}
        {kin.gears
          .filter((g) => g.plane === 'front')
          .map((g) => (
            <GearNode key={g.id} gear={g} aligned={kin.gearsAligned} />
          ))}

        {/* Phase-Lock Alignment Reticle Flash when gears synchronize */}
        {kin.gearsAligned && kin.gearSplitProgress < 0.85 && (
          <g opacity={(1 - kin.gearSplitProgress) * 0.9}>
            <circle
              cx="0"
              cy="0"
              r="76"
              fill="none"
              stroke="#f0d79e"
              strokeWidth="1.5"
              strokeDasharray="16 10"
            />
            <circle
              cx="0"
              cy="0"
              r="86"
              fill="none"
              stroke="rgba(186,230,253,0.45)"
              strokeWidth="1"
            />
          </g>
        )}
      </svg>
    </div>
  );
};
