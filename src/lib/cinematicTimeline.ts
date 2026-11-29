/**
 * Deterministic 4-beat scroll-to-scene timeline engine for the CelStore™ cinematic hero.
 * Pure TypeScript — zero DOM, Canvas, or React dependencies.
 */

export type BeatId = 'establish' | 'optics' | 'craft' | 'resolve';

export interface BeatCameraPose {
  scale: number;
  panX: number; // fraction of canvas width
  panY: number; // fraction of canvas height
}

export interface BeatCopyState {
  opacity: number;
  translateY: number; // px
  interactive: boolean;
}

export interface CinematicFrameState {
  progress: number;
  activeBeatIndex: 0 | 1 | 2 | 3;
  activeBeatId: BeatId;
  beatProgress: number;
  /** Crossfade weights for keyframes [beat1, beat2, beat3, beat4] */
  weights: [number, number, number, number];
  /** Camera dolly/pan pose for each keyframe layer */
  poses: [BeatCameraPose, BeatCameraPose, BeatCameraPose, BeatCameraPose];
  /** Normalized horizontal specular rim-light sweep [0..1] */
  sheenX: number;
  /** Deterministic overlay copy states (prevents hidden layers blocking clicks) */
  copyStates: [BeatCopyState, BeatCopyState, BeatCopyState, BeatCopyState];
}

export interface CoverCropRect {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

export const BEAT_IDS: readonly [BeatId, BeatId, BeatId, BeatId] = [
  'establish',
  'optics',
  'craft',
  'resolve',
];

/** Canonical scroll progress targets when jumping directly to a chapter */
export const BEAT_ANCHOR_PROGRESS: readonly [number, number, number, number] = [
  0.04,
  0.37,
  0.63,
  0.93,
];

export function clamp(value: number, min = 0, max = 1): number {
  if (!Number.isFinite(value)) return min;
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge1 === edge0) return x >= edge1 ? 1 : 0;
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * t;
}

/**
 * Computes normalized [0..1] scroll progress for a bounded sticky section.
 * Works identically scrolling forward, backward, after resize, refresh, or instant jump.
 */
export function computeScrollProgress(
  rectTop: number,
  containerHeight: number,
  viewportHeight: number
): number {
  const scrollableDistance = containerHeight - viewportHeight;
  if (!Number.isFinite(scrollableDistance) || scrollableDistance <= 0) {
    return 0;
  }
  const progress = clamp(-rectTop / scrollableDistance, 0, 1);
  return progress === 0 ? 0 : progress;
}

/**
 * Computes exact document scrollY coordinate to land on a given chapter beat.
 */
export function getBeatTargetScrollY(
  containerOffsetTop: number,
  containerHeight: number,
  viewportHeight: number,
  beatIndex: 0 | 1 | 2 | 3
): number {
  const scrollableDistance = Math.max(0, containerHeight - viewportHeight);
  return Math.max(
    0,
    Math.round(containerOffsetTop + scrollableDistance * BEAT_ANCHOR_PROGRESS[beatIndex])
  );
}

/**
 * Maps progress in [0..1] deterministically to 4 choreographed studio beats:
 *  - Beat 0 (0.00 - 0.25): Establish titanium monolith (slow dolly push-in)
 *  - Beat 1 (0.25 - 0.50): Reveal sapphire triple optics & A18 Pro specs (macro drift)
 *  - Beat 2 (0.50 - 0.75): Architectural titanium rail & haptic craft (vertical glide)
 *  - Beat 3 (0.75 - 1.00): Resolve into awakened OLED studio balance + live configurator
 */
export function evaluateCinematicFrame(rawProgress: number): CinematicFrameState {
  const p = clamp(rawProgress, 0, 1);

  // Smooth crossfades across 4 studio keyframes
  const t01 = smoothstep(0.20, 0.30, p);
  const t12 = smoothstep(0.45, 0.55, p);
  const t23 = smoothstep(0.70, 0.80, p);

  const w0 = clamp(1 - t01, 0, 1);
  const w1 = clamp(t01 * (1 - t12), 0, 1);
  const w2 = clamp(t12 * (1 - t23), 0, 1);
  const w3 = clamp(t23, 0, 1);

  let activeBeatIndex: 0 | 1 | 2 | 3 = 0;
  let beatProgress = 0;
  if (p < 0.25) {
    activeBeatIndex = 0;
    beatProgress = clamp(p / 0.25, 0, 1);
  } else if (p < 0.50) {
    activeBeatIndex = 1;
    beatProgress = clamp((p - 0.25) / 0.25, 0, 1);
  } else if (p < 0.75) {
    activeBeatIndex = 2;
    beatProgress = clamp((p - 0.50) / 0.25, 0, 1);
  } else {
    activeBeatIndex = 3;
    beatProgress = clamp((p - 0.75) / 0.25, 0, 1);
  }

  // Choreographed optical dolly & pan poses
  const pose0: BeatCameraPose = {
    scale: lerp(1.0, 1.09, smoothstep(0.0, 0.31, p)),
    panX: lerp(0.0, -0.02, smoothstep(0.0, 0.31, p)),
    panY: lerp(0.008, -0.012, smoothstep(0.0, 0.31, p)),
  };

  const pose1: BeatCameraPose = {
    scale: lerp(1.08, 1.015, smoothstep(0.20, 0.56, p)),
    panX: lerp(0.018, -0.014, smoothstep(0.20, 0.56, p)),
    panY: lerp(0.012, -0.01, smoothstep(0.20, 0.56, p)),
  };

  const pose2: BeatCameraPose = {
    scale: lerp(1.02, 1.095, smoothstep(0.45, 0.80, p)),
    panX: lerp(-0.012, 0.014, smoothstep(0.45, 0.80, p)),
    panY: lerp(0.016, -0.016, smoothstep(0.45, 0.80, p)),
  };

  const pose3: BeatCameraPose = {
    scale: lerp(1.065, 1.0, smoothstep(0.70, 1.0, p)),
    panX: lerp(0.015, 0.0, smoothstep(0.70, 1.0, p)),
    panY: lerp(0.008, 0.0, smoothstep(0.70, 1.0, p)),
  };

  // Copy states: Beat 0 readable at p = 0; strict non-overlapping interactivity
  const copy0Opacity = clamp(1 - smoothstep(0.17, 0.25, p), 0, 1);
  const copy0TranslateY = lerp(0, -18, smoothstep(0.15, 0.26, p));

  const copy1Enter = smoothstep(0.25, 0.33, p);
  const copy1Exit = 1 - smoothstep(0.43, 0.50, p);
  const copy1Opacity = clamp(copy1Enter * copy1Exit, 0, 1);
  const copy1TranslateY = lerp(22, 0, copy1Enter) + lerp(0, -16, 1 - copy1Exit);

  const copy2Enter = smoothstep(0.50, 0.58, p);
  const copy2Exit = 1 - smoothstep(0.68, 0.75, p);
  const copy2Opacity = clamp(copy2Enter * copy2Exit, 0, 1);
  const copy2TranslateY = lerp(22, 0, copy2Enter) + lerp(0, -16, 1 - copy2Exit);

  const copy3Enter = smoothstep(0.75, 0.83, p);
  const copy3Opacity = clamp(copy3Enter, 0, 1);
  const copy3TranslateY = lerp(24, 0, copy3Enter);

  return {
    progress: p,
    activeBeatIndex,
    activeBeatId: BEAT_IDS[activeBeatIndex],
    beatProgress,
    weights: [w0, w1, w2, w3],
    poses: [pose0, pose1, pose2, pose3],
    sheenX: clamp(0.16 + p * 0.72, 0, 1),
    copyStates: [
      { opacity: copy0Opacity, translateY: copy0TranslateY, interactive: copy0Opacity > 0.55 },
      { opacity: copy1Opacity, translateY: copy1TranslateY, interactive: copy1Opacity > 0.55 },
      { opacity: copy2Opacity, translateY: copy2TranslateY, interactive: copy2Opacity > 0.55 },
      { opacity: copy3Opacity, translateY: copy3TranslateY, interactive: copy3Opacity > 0.55 },
    ],
  };
}

/**
 * Computes source rectangle for object-fit: cover with focal-point bias, dolly zoom, and micro-pan.
 */
export function computeCoverCrop(
  imgWidth: number,
  imgHeight: number,
  canvasWidth: number,
  canvasHeight: number,
  focalX = 0.5,
  focalY = 0.5,
  zoom = 1,
  panX = 0,
  panY = 0
): CoverCropRect {
  const safeImgW = Math.max(1, imgWidth);
  const safeImgH = Math.max(1, imgHeight);
  const safeCanvasW = Math.max(1, canvasWidth);
  const safeCanvasH = Math.max(1, canvasHeight);
  const safeZoom = Math.max(1, zoom);

  const imgAspect = safeImgW / safeImgH;
  const canvasAspect = safeCanvasW / safeCanvasH;

  let baseW = safeImgW;
  let baseH = safeImgH;

  if (imgAspect > canvasAspect) {
    baseW = safeImgH * canvasAspect;
  } else {
    baseH = safeImgW / canvasAspect;
  }

  const sw = baseW / safeZoom;
  const sh = baseH / safeZoom;

  const maxOffsetX = Math.max(0, safeImgW - sw);
  const maxOffsetY = Math.max(0, safeImgH - sh);

  const desiredCenterX = clamp(focalX + panX, 0, 1) * safeImgW;
  const desiredCenterY = clamp(focalY + panY, 0, 1) * safeImgH;

  const sx = clamp(desiredCenterX - sw / 2, 0, maxOffsetX);
  const sy = clamp(desiredCenterY - sh / 2, 0, maxOffsetY);

  return { sx, sy, sw, sh };
}
