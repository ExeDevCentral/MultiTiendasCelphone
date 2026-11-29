import { describe, expect, it } from 'vitest';
import {
  BEAT_ANCHOR_PROGRESS,
  computeCoverCrop,
  computeScrollProgress,
  evaluateCinematicFrame,
  getBeatTargetScrollY,
} from '../src/lib/cinematicTimeline';

describe('cinematicTimeline deterministic scroll mapping', () => {
  it('clamps scroll progress cleanly at boundaries and handles mid-scroll positions', () => {
    // Above the sticky section
    expect(computeScrollProgress(240, 3000, 1000)).toBe(0);
    // Exactly at section top
    expect(computeScrollProgress(0, 3000, 1000)).toBe(0);
    // Halfway through 2000px scrollable span
    expect(computeScrollProgress(-1000, 3000, 1000)).toBe(0.5);
    // Past the end of the section
    expect(computeScrollProgress(-2400, 3000, 1000)).toBe(1);
    // Degenerate viewport taller than container
    expect(computeScrollProgress(-100, 800, 1000)).toBe(0);
  });

  it('produces identical deterministic state moving forward or backward to the same progress', () => {
    const forward = evaluateCinematicFrame(0.52);
    const backward = evaluateCinematicFrame(0.52);
    expect(forward).toEqual(backward);
    expect(forward.activeBeatIndex).toBe(1);
    expect(forward.activeBeatId).toBe('optics');
  });

  it('keeps Beat 0 immediately readable and interactive before any scrolling (p = 0)', () => {
    const start = evaluateCinematicFrame(0);
    expect(start.activeBeatIndex).toBe(0);
    expect(start.weights[0]).toBe(1);
    expect(start.weights[1]).toBe(0);
    expect(start.weights[2]).toBe(0);
    expect(start.copyStates[0].opacity).toBe(1);
    expect(start.copyStates[0].interactive).toBe(true);
    expect(start.copyStates[1].interactive).toBe(false);
    expect(start.copyStates[2].interactive).toBe(false);
  });

  it('resolves cleanly into Beat 2 interactive configurator at p = 1', () => {
    const end = evaluateCinematicFrame(1);
    expect(end.activeBeatIndex).toBe(2);
    expect(end.activeBeatId).toBe('resolve');
    expect(end.weights[2]).toBe(1);
    expect(end.copyStates[2].opacity).toBe(1);
    expect(end.copyStates[2].interactive).toBe(true);
    expect(end.copyStates[0].interactive).toBe(false);
    expect(end.copyStates[1].interactive).toBe(false);
  });

  it('never leaves more than one copy beat interactive at any point across [0..1]', () => {
    for (let i = 0; i <= 100; i++) {
      const state = evaluateCinematicFrame(i / 100);
      const interactiveCount = state.copyStates.filter((c) => c.interactive).length;
      expect(interactiveCount).toBeLessThanOrEqual(1);
      // Total visual weight stays strictly positive so there is never a blank frame
      const totalWeight = state.weights[0] + state.weights[1] + state.weights[2];
      expect(totalWeight).toBeGreaterThan(0.7);
    }
  });

  it('computes accurate chapter jump targets matching each beat index', () => {
    const containerTop = 80;
    const containerHeight = 3200;
    const viewportHeight = 1000;

    ([0, 1, 2] as const).forEach((beatIndex) => {
      const targetY = getBeatTargetScrollY(containerTop, containerHeight, viewportHeight, beatIndex);
      const rectTopAtTarget = containerTop - targetY;
      const derivedProgress = computeScrollProgress(rectTopAtTarget, containerHeight, viewportHeight);
      expect(derivedProgress).toBeCloseTo(BEAT_ANCHOR_PROGRESS[beatIndex], 2);
      expect(evaluateCinematicFrame(derivedProgress).activeBeatIndex).toBe(beatIndex);
    });
  });

  it('computes bounded cover-crop rectangles without overflowing source image bounds', () => {
    const desktopCrop = computeCoverCrop(1920, 1080, 1440, 900, 0.56, 0.5, 1.08, -0.02, 0.01);
    expect(desktopCrop.sx).toBeGreaterThanOrEqual(0);
    expect(desktopCrop.sy).toBeGreaterThanOrEqual(0);
    expect(desktopCrop.sx + desktopCrop.sw).toBeLessThanOrEqual(1920.001);
    expect(desktopCrop.sy + desktopCrop.sh).toBeLessThanOrEqual(1080.001);

    const mobileCrop = computeCoverCrop(1920, 1080, 390, 844, 0.68, 0.5, 1.05, 0.01, -0.01);
    expect(mobileCrop.sx).toBeGreaterThanOrEqual(0);
    expect(mobileCrop.sy).toBeGreaterThanOrEqual(0);
    expect(mobileCrop.sx + mobileCrop.sw).toBeLessThanOrEqual(1920.001);
    expect(mobileCrop.sy + mobileCrop.sh).toBeLessThanOrEqual(1080.001);
  });
});
