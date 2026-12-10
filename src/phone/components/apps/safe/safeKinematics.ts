export const SAFE_CIPHER_DIGITS: readonly [string, string, string, string] = ['2', '4', '2', '7'];

export interface LaserBeamState {
  id: number;
  kind: 'horizontal' | 'diagonal';
  yPercent: number;
  angleDeg: number;
  glitchStart: number;
  offThreshold: number;
  status: 'active' | 'glitching' | 'off';
}

export interface GearDefinition {
  id: number;
  plane: 'back' | 'mid' | 'front';
  cx: number;
  cy: number;
  radius: number;
  teeth: number;
  direction: 1 | -1;
  speedMultiplier: number;
  initialAngle: number;
  accent: 'steel' | 'gunmetal' | 'bronze';
}

export interface GearState {
  id: number;
  plane: 'back' | 'mid' | 'front';
  cx: number;
  cy: number;
  radius: number;
  teeth: number;
  direction: 1 | -1;
  speedMultiplier: number;
  rotationDeg: number;
  outwardOffsetPx: number;
  accent: 'steel' | 'gunmetal' | 'bronze';
}

export interface BreachKinematics {
  clampedProgress: number;
  activeStage: 1 | 2 | 3;
  wheelRotationDeg: number;
  wheelSpinIntensity: number;
  boltRetractProgress: number;
  seamGlowIntensity: number;
  doorSplitProgress: number;
  gearLayerScale: number;
  gearLayerOpacity: number;
  gearSplitProgress: number;
  gearsAligned: boolean;
  gears: GearState[];
  laserLayerScale: number;
  laserLayerOpacity: number;
  lasers: LaserBeamState[];
  activeLasersCount: number;
  allLasersOff: boolean;
  cryoRevealProgress: number;
  specularAngleDeg: number;
  isDoorsOpening: boolean;
}

export const GEAR_DEFINITIONS: readonly GearDefinition[] = [
  // Plane 1: Deep Background Asymmetrical Structural Gears (5 gears)
  { id: 1, plane: 'back', cx: -118, cy: -162, radius: 108, teeth: 22, direction: 1, speedMultiplier: 0.48, initialAngle: 12, accent: 'gunmetal' },
  { id: 2, plane: 'back', cx: 82, cy: -188, radius: 74, teeth: 15, direction: -1, speedMultiplier: 0.72, initialAngle: -20, accent: 'gunmetal' },
  { id: 3, plane: 'back', cx: 138, cy: -38, radius: 96, teeth: 20, direction: 1, speedMultiplier: 0.54, initialAngle: 33, accent: 'gunmetal' },
  { id: 4, plane: 'back', cx: -134, cy: 48, radius: 84, teeth: 17, direction: -1, speedMultiplier: 0.64, initialAngle: -14, accent: 'gunmetal' },
  { id: 5, plane: 'back', cx: 44, cy: 174, radius: 112, teeth: 22, direction: -1, speedMultiplier: 0.45, initialAngle: 25, accent: 'gunmetal' },

  // Plane 2: Midground Off-Axis Machined Transmission Cluster (6 gears)
  { id: 6, plane: 'mid', cx: -34, cy: -116, radius: 68, teeth: 14, direction: -1, speedMultiplier: 0.95, initialAngle: 8, accent: 'steel' },
  { id: 7, plane: 'mid', cx: 78, cy: -92, radius: 54, teeth: 12, direction: 1, speedMultiplier: 1.2, initialAngle: 22, accent: 'bronze' },
  { id: 8, plane: 'mid', cx: -88, cy: -22, radius: 62, teeth: 13, direction: 1, speedMultiplier: 1.05, initialAngle: -19, accent: 'bronze' },
  { id: 9, plane: 'mid', cx: 28, cy: 18, radius: 78, teeth: 16, direction: -1, speedMultiplier: 0.85, initialAngle: 14, accent: 'steel' },
  { id: 10, plane: 'mid', cx: -64, cy: 118, radius: 72, teeth: 15, direction: 1, speedMultiplier: 0.92, initialAngle: 31, accent: 'steel' },
  { id: 11, plane: 'mid', cx: 116, cy: 96, radius: 52, teeth: 11, direction: 1, speedMultiplier: 1.28, initialAngle: -9, accent: 'bronze' },

  // Plane 3: Foreground High-Speed Pinions & Escapement Couplers (4 gears)
  { id: 12, plane: 'front', cx: -28, cy: -38, radius: 44, teeth: 10, direction: 1, speedMultiplier: 1.55, initialAngle: 0, accent: 'bronze' },
  { id: 13, plane: 'front', cx: 88, cy: -18, radius: 34, teeth: 8, direction: -1, speedMultiplier: 1.95, initialAngle: 17, accent: 'steel' },
  { id: 14, plane: 'front', cx: -18, cy: 76, radius: 38, teeth: 9, direction: -1, speedMultiplier: 1.75, initialAngle: -24, accent: 'bronze' },
  { id: 15, plane: 'front', cx: -116, cy: 168, radius: 46, teeth: 10, direction: -1, speedMultiplier: 1.48, initialAngle: 11, accent: 'bronze' },

  // Peripheral Edge Pinions & Idler Gears filling outer empty spaces (6 gears)
  { id: 16, plane: 'mid', cx: -8, cy: -196, radius: 42, teeth: 10, direction: 1, speedMultiplier: 1.45, initialAngle: 15, accent: 'steel' },
  { id: 17, plane: 'front', cx: 148, cy: -134, radius: 36, teeth: 9, direction: -1, speedMultiplier: 1.8, initialAngle: -12, accent: 'bronze' },
  { id: 18, plane: 'front', cx: -152, cy: -54, radius: 38, teeth: 9, direction: -1, speedMultiplier: 1.7, initialAngle: 24, accent: 'steel' },
  { id: 19, plane: 'mid', cx: -154, cy: 116, radius: 44, teeth: 10, direction: 1, speedMultiplier: 1.38, initialAngle: -8, accent: 'gunmetal' },
  { id: 20, plane: 'front', cx: 154, cy: 36, radius: 34, teeth: 8, direction: -1, speedMultiplier: 1.9, initialAngle: 19, accent: 'bronze' },
  { id: 21, plane: 'mid', cx: 132, cy: 178, radius: 44, teeth: 10, direction: 1, speedMultiplier: 1.42, initialAngle: -16, accent: 'steel' },
];

export const LASER_THRESHOLDS: readonly Omit<LaserBeamState, 'status'>[] = [
  { id: 1, kind: 'horizontal', yPercent: 11, angleDeg: 0, glitchStart: 70.5, offThreshold: 73.5 },
  { id: 2, kind: 'diagonal', yPercent: 20, angleDeg: 14, glitchStart: 73.6, offThreshold: 76.8 },
  { id: 3, kind: 'horizontal', yPercent: 30, angleDeg: 0, glitchStart: 76.9, offThreshold: 80.0 },
  { id: 4, kind: 'diagonal', yPercent: 40, angleDeg: -14, glitchStart: 80.1, offThreshold: 83.2 },
  { id: 5, kind: 'horizontal', yPercent: 50, angleDeg: 0, glitchStart: 83.3, offThreshold: 86.5 },
  { id: 6, kind: 'diagonal', yPercent: 60, angleDeg: 13, glitchStart: 86.6, offThreshold: 89.8 },
  { id: 7, kind: 'horizontal', yPercent: 70, angleDeg: 0, glitchStart: 89.9, offThreshold: 93.0 },
  { id: 8, kind: 'diagonal', yPercent: 79, angleDeg: -13, glitchStart: 93.1, offThreshold: 96.2 },
  { id: 9, kind: 'horizontal', yPercent: 88, angleDeg: 0, glitchStart: 96.3, offThreshold: 99.3 },
];

export function computeAngleDeltaDeg(prevRad: number, nextRad: number): number {
  let diff = ((nextRad - prevRad) * 180) / Math.PI;
  while (diff > 180) diff -= 360;
  while (diff < -180) diff += 360;
  return diff;
}

function clamp01(val: number): number {
  return Math.max(0, Math.min(1, val));
}

export function buildMachinedGearPath(outerR: number, rootR: number, teethCount: number): string {
  const step = (Math.PI * 2) / teethCount;
  let d = '';
  for (let i = 0; i < teethCount; i++) {
    const base = i * step;
    const a1 = base;
    const a2 = base + step * 0.16;
    const a3 = base + step * 0.46;
    const a4 = base + step * 0.62;

    const p1x = Math.cos(a1) * rootR;
    const p1y = Math.sin(a1) * rootR;
    const p2x = Math.cos(a2) * outerR;
    const p2y = Math.sin(a2) * outerR;
    const p3x = Math.cos(a3) * outerR;
    const p3y = Math.sin(a3) * outerR;
    const p4x = Math.cos(a4) * rootR;
    const p4y = Math.sin(a4) * rootR;

    d += `${i === 0 ? 'M' : 'L'} ${p1x.toFixed(1)} ${p1y.toFixed(1)} `;
    d += `L ${p2x.toFixed(1)} ${p2y.toFixed(1)} L ${p3x.toFixed(1)} ${p3y.toFixed(1)} L ${p4x.toFixed(1)} ${p4y.toFixed(1)} `;
  }
  d += 'Z';
  return d;
}

/** Precomputed static SVG paths for all 21 gears so they are never rebuilt per animation frame. */
export const GEAR_PATHS_BY_ID: Readonly<Record<number, string>> = Object.fromEntries(
  GEAR_DEFINITIONS.map((g) => {
    const toothDepth = g.plane === 'back' ? 12 : g.plane === 'mid' ? 10 : 7;
    return [g.id, buildMachinedGearPath(g.radius, g.radius - toothDepth, g.teeth)];
  })
);

export function computeBreachKinematics(rawProgress: number): BreachKinematics {
  const clampedProgress = Math.max(0, Math.min(100, Number(rawProgress.toFixed(2))));

  const activeStage: 1 | 2 | 3 =
    clampedProgress < 35 ? 1 : clampedProgress < 70 ? 2 : 3;

  // Stage 1: Gunmetal vault door, hydraulic bolts & 6-spoke wheel (0% -> 35%)
  const stage1SpinRatio = clamp01(clampedProgress / 28);
  const easedSpin = stage1SpinRatio * (0.35 + 0.65 * stage1SpinRatio);
  const wheelRotationDeg = Number((easedSpin * 420).toFixed(1));
  const specularAngleDeg = Number(((wheelRotationDeg * 0.7) % 360).toFixed(1));
  const wheelSpinIntensity =
    clampedProgress > 0.5 && clampedProgress < 31
      ? Number(Math.sin(clamp01(clampedProgress / 30) * Math.PI).toFixed(3))
      : 0;
  // Hydraulic locking bolts retract smoothly between 6% and 25% before the seam splits at 26%
  const boltRetractProgress = Number(clamp01((clampedProgress - 6) / 19).toFixed(3));
  const doorSplitProgress = Number(clamp01((clampedProgress - 26) / 9).toFixed(3));
  // Cold cryo-light bloom radiating through the splitting seam (peaks as doors open, then settles)
  const seamGlowIntensity = Number(
    (
      Math.sin(doorSplitProgress * Math.PI) * 0.9 +
      clamp01((clampedProgress - 22) / 6) * (1 - doorSplitProgress) * 0.35
    ).toFixed(3)
  );

  // Stage 2: 21 asymmetrical multi-layered gears (35% -> 70%)
  const gearIntroRatio = clamp01((clampedProgress - 23) / 13);
  const gearSplitProgress = Number(clamp01((clampedProgress - 62) / 8).toFixed(3));
  const gearLayerScale = Number(
    (0.82 + gearIntroRatio * 0.18 + gearSplitProgress * 0.26).toFixed(3)
  );
  const gearLayerOpacity = Number(
    (clamp01((clampedProgress - 21) / 9) * (1 - clamp01((clampedProgress - 66) / 5))).toFixed(3)
  );

  const gearSpinDeg = Math.max(0, clampedProgress - 24) * 11.5;
  const gearsAligned = clampedProgress >= 60 && clampedProgress <= 72;
  const baseOutwardPx = gearSplitProgress * 235;

  const gears: GearState[] = GEAR_DEFINITIONS.map((g) => {
    const planeOutwardScale = g.plane === 'back' ? 0.8 : g.plane === 'mid' ? 1.05 : 1.25;
    const rot = g.initialAngle + g.direction * gearSpinDeg * g.speedMultiplier;
    return {
      id: g.id,
      plane: g.plane,
      cx: g.cx,
      cy: g.cy,
      radius: g.radius,
      teeth: g.teeth,
      direction: g.direction,
      speedMultiplier: g.speedMultiplier,
      rotationDeg: Number(rot.toFixed(1)),
      outwardOffsetPx: Number((baseOutwardPx * planeOutwardScale).toFixed(1)),
      accent: g.accent,
    };
  });

  // Stage 3: Laser barrier & cryo-chamber (70% -> 100%)
  const laserIntroRatio = clamp01((clampedProgress - 59) / 12);
  const laserLayerScale = Number((0.88 + laserIntroRatio * 0.12).toFixed(3));
  const laserLayerOpacity = Number(clamp01((clampedProgress - 57) / 10).toFixed(3));

  const lasers: LaserBeamState[] = LASER_THRESHOLDS.map((lt) => {
    const status: 'active' | 'glitching' | 'off' =
      clampedProgress >= lt.offThreshold
        ? 'off'
        : clampedProgress >= lt.glitchStart
        ? 'glitching'
        : 'active';
    return { ...lt, status };
  });

  const activeLasersCount = lasers.filter((l) => l.status !== 'off').length;
  const allLasersOff = clampedProgress >= 99.5;
  const cryoRevealProgress = Number(clamp01((clampedProgress - 86) / 14).toFixed(3));

  return {
    clampedProgress,
    activeStage,
    wheelRotationDeg,
    wheelSpinIntensity,
    boltRetractProgress,
    seamGlowIntensity,
    doorSplitProgress,
    gearLayerScale,
    gearLayerOpacity,
    gearSplitProgress,
    gearsAligned,
    gears,
    laserLayerScale,
    laserLayerOpacity,
    lasers,
    activeLasersCount,
    allLasersOff,
    cryoRevealProgress,
    specularAngleDeg,
    isDoorsOpening: allLasersOff,
  };
}
