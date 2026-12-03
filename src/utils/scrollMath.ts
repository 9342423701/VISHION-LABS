export interface ChapterMeta {
  index: number;
  id: string;
  label: string;
  start: number;
  end: number;
}

export const CHAPTERS: ChapterMeta[] = [
  { index: 0, id: 'hero', label: 'Hero', start: 0, end: 0.16 },
  { index: 1, id: 'campaigns', label: 'Campaigns', start: 0.16, end: 0.36 },
  { index: 2, id: 'capabilities', label: 'Capabilities', start: 0.36, end: 0.56 },
  { index: 3, id: 'studio-reel', label: 'Studio Reel', start: 0.56, end: 0.76 },
  { index: 4, id: 'contact', label: 'Book Call', start: 0.76, end: 1.0 },
];

export interface StudioCameraPose {
  chapterIndex: number;
  cameraX: number;
  cameraY: number;
  cameraZ: number;
  lookAtX: number;
  lookAtY: number;
  lookAtZ: number;
  fov: number;
  brandX: number;
  brandY: number;
  brandZ: number;
  brandRotY: number;
  brandScale: number;
  brandVisibility: number;
  studioEnergy: number;
  beamBoost: number;
}

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function getActiveChapterIndex(progress: number): number {
  const p = clamp01(progress);
  for (let i = CHAPTERS.length - 1; i >= 0; i--) {
    if (p >= CHAPTERS[i].start) {
      return CHAPTERS[i].index;
    }
  }
  return 0;
}

interface StudioKeyframe {
  t: number;
  cameraX: number;
  cameraY: number;
  cameraZ: number;
  lookAtX: number;
  lookAtY: number;
  lookAtZ: number;
  fov: number;
  brandX: number;
  brandY: number;
  brandZ: number;
  brandRotY: number;
  brandScale: number;
  brandVisibility: number;
  studioEnergy: number;
  beamBoost: number;
}

const STUDIO_KEYFRAMES: StudioKeyframe[] = [
  {
    // 0% Hero: Wide cyber-studio establishing frame; VISHION LABS + Camera O + Tripod I locked crisp on upper-right stage
    t: 0.0,
    cameraX: 0.0,
    cameraY: 3.45,
    cameraZ: 15.6,
    lookAtX: 0.3,
    lookAtY: 2.55,
    lookAtZ: -0.8,
    fov: 44,
    brandX: 2.05,
    brandY: 3.0,
    brandZ: 5.55,
    brandRotY: -0.18,
    brandScale: 0.62,
    brandVisibility: 1.0,
    studioEnergy: 1.0,
    beamBoost: 1.15,
  },
  {
    // 20% Campaigns: Dolly push past foreground into cyan-crimson crossfire volumetric corridor
    t: 0.2,
    cameraX: -1.65,
    cameraY: 2.85,
    cameraZ: 11.4,
    lookAtX: 0.6,
    lookAtY: 2.1,
    lookAtZ: -1.8,
    fov: 46,
    brandX: 3.25,
    brandY: 3.9,
    brandZ: 2.2,
    brandRotY: -0.34,
    brandScale: 0.5,
    brandVisibility: 0.28,
    studioEnergy: 0.85,
    beamBoost: 1.35,
  },
  {
    // 42% Capabilities & Estimator: Wide orbital glide past right parabolic reflector canopy
    t: 0.42,
    cameraX: 2.85,
    cameraY: 4.35,
    cameraZ: 11.8,
    lookAtX: -0.5,
    lookAtY: 2.0,
    lookAtZ: -1.5,
    fov: 47,
    brandX: -1.8,
    brandY: 4.3,
    brandZ: 1.4,
    brandRotY: 0.28,
    brandScale: 0.48,
    brandVisibility: 0.22,
    studioEnergy: 0.9,
    beamBoost: 1.4,
  },
  {
    // 62% Studio Reel: Elevated crane view over all 4 symmetrical strobe stands & concrete gaffer floor
    t: 0.62,
    cameraX: -0.35,
    cameraY: 6.1,
    cameraZ: 12.6,
    lookAtX: 0.0,
    lookAtY: 1.85,
    lookAtZ: -1.0,
    fov: 48,
    brandX: 0.0,
    brandY: 4.9,
    brandZ: 0.2,
    brandRotY: 0.04,
    brandScale: 0.46,
    brandVisibility: 0.2,
    studioEnergy: 0.95,
    beamBoost: 1.5,
  },
  {
    // 80% Vishion Difference & Reels: Low anamorphic push skimming C-stand base rigs & cyclorama rim bar
    t: 0.8,
    cameraX: -2.1,
    cameraY: 1.65,
    cameraZ: 9.2,
    lookAtX: 0.5,
    lookAtY: 2.55,
    lookAtZ: -2.2,
    fov: 45,
    brandX: 1.9,
    brandY: 3.4,
    brandZ: -1.2,
    brandRotY: -0.22,
    brandScale: 0.54,
    brandVisibility: 0.34,
    studioEnergy: 0.92,
    beamBoost: 1.38,
  },
  {
    // 100% Book Call & Footer: Symmetrical pull-back stage finale with glowing VISHION LABS behind CTA band
    t: 1.0,
    cameraX: 0.2,
    cameraY: 3.25,
    cameraZ: 14.8,
    lookAtX: 0.2,
    lookAtY: 2.45,
    lookAtZ: -1.2,
    fov: 42,
    brandX: 1.45,
    brandY: 3.35,
    brandZ: 3.6,
    brandRotY: -0.1,
    brandScale: 0.56,
    brandVisibility: 0.55,
    studioEnergy: 1.0,
    beamBoost: 1.25,
  },
];

export function computeStudioCameraPose(
  scrollProgress: number,
  pointerX = 0,
  pointerY = 0,
): StudioCameraPose {
  const p = clamp01(scrollProgress);
  const px = Math.max(-1, Math.min(1, Number.isFinite(pointerX) ? pointerX : 0));
  const py = Math.max(-1, Math.min(1, Number.isFinite(pointerY) ? pointerY : 0));

  let segStart = STUDIO_KEYFRAMES[0];
  let segEnd = STUDIO_KEYFRAMES[STUDIO_KEYFRAMES.length - 1];

  for (let i = 0; i < STUDIO_KEYFRAMES.length - 1; i++) {
    if (p >= STUDIO_KEYFRAMES[i].t && p <= STUDIO_KEYFRAMES[i + 1].t) {
      segStart = STUDIO_KEYFRAMES[i];
      segEnd = STUDIO_KEYFRAMES[i + 1];
      break;
    }
  }

  const span = Math.max(0.0001, segEnd.t - segStart.t);
  const localT = smoothstep(0, 1, (p - segStart.t) / span);

  return {
    chapterIndex: getActiveChapterIndex(p),
    cameraX: lerp(segStart.cameraX, segEnd.cameraX, localT) + px * 0.55,
    cameraY: lerp(segStart.cameraY, segEnd.cameraY, localT) - py * 0.35,
    cameraZ: lerp(segStart.cameraZ, segEnd.cameraZ, localT),
    lookAtX: lerp(segStart.lookAtX, segEnd.lookAtX, localT) + px * 0.16,
    lookAtY: lerp(segStart.lookAtY, segEnd.lookAtY, localT) - py * 0.12,
    lookAtZ: lerp(segStart.lookAtZ, segEnd.lookAtZ, localT),
    fov: lerp(segStart.fov, segEnd.fov, localT),
    brandX: lerp(segStart.brandX, segEnd.brandX, localT),
    brandY: lerp(segStart.brandY, segEnd.brandY, localT),
    brandZ: lerp(segStart.brandZ, segEnd.brandZ, localT),
    brandRotY: lerp(segStart.brandRotY, segEnd.brandRotY, localT) + px * 0.08,
    brandScale: lerp(segStart.brandScale, segEnd.brandScale, localT),
    brandVisibility: lerp(segStart.brandVisibility, segEnd.brandVisibility, localT),
    studioEnergy: lerp(segStart.studioEnergy, segEnd.studioEnergy, localT),
    beamBoost: lerp(segStart.beamBoost, segEnd.beamBoost, localT),
  };
}
