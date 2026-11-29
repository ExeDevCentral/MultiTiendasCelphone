import { describe, expect, it } from 'vitest';
import {
  BEAT_ANCHOR_PROGRESS,
  computeCoverCrop,
  computeScrollProgress,
  evaluateCinematicFrame,
  getBeatTargetScrollY,
} from '../src/lib/cinematicTimeline';

describe('cinematicTimeline 4-beat deterministic scroll mapping', () => {
  it('clamps scroll progress cleanly at boundaries and handles mid-scroll positions', () => {
    expect(computeScrollProgress(240, 3600, 1000)).toBe(0);
    expect(computeScrollProgress(0, 3600, 1000)).toBe(0);
    expect(computeScrollProgress(-1300, 3600, 1000)).toBe(0.5);
    expect(computeScrollProgress(-3000, 3600, 1000)).toBe(1);
    expect(computeScrollProgress(-100, 800, 1000)).toBe(0);
  });

  it('produces identical deterministic state moving forward or backward to the same progress', () => {
    const forward = evaluateCinematicFrame(0.62);
    const backward = evaluateCinematicFrame(0.62);
    expect(forward).toEqual(backward);
    expect(forward.activeBeatIndex).toBe(2);
    expect(forward.activeBeatId).toBe('craft');
  });

  it('keeps Beat 0 immediately readable and interactive before any scrolling (p = 0)', () => {
    const start = evaluateCinematicFrame(0);
    expect(start.activeBeatIndex).toBe(0);
    expect(start.weights[0]).toBe(1);
    expect(start.weights[1]).toBe(0);
    expect(start.weights[2]).toBe(0);
    expect(start.weights[3]).toBe(0);
    expect(start.copyStates[0].opacity).toBe(1);
    expect(start.copyStates[0].interactive).toBe(true);
    expect(start.copyStates[1].interactive).toBe(false);
    expect(start.copyStates[2].interactive).toBe(false);
    expect(start.copyStates[3].interactive).toBe(false);
  });

  it('resolves cleanly into Beat 3 interactive configurator at p = 1', () => {
    const end = evaluateCinematicFrame(1);
    expect(end.activeBeatIndex).toBe(3);
    expect(end.activeBeatId).toBe('resolve');
    expect(end.weights[3]).toBe(1);
    expect(end.copyStates[3].opacity).toBe(1);
    expect(end.copyStates[3].interactive).toBe(true);
    expect(end.copyStates[0].interactive).toBe(false);
    expect(end.copyStates[1].interactive).toBe(false);
    expect(end.copyStates[2].interactive).toBe(false);
  });

  it('never leaves more than one copy beat interactive or flashes blank frames across [0..1]', () => {
    for (let i = 0; i <= 100; i++) {
      const state = evaluateCinematicFrame(i / 100);
      const interactiveCount = state.copyStates.filter((c) => c.interactive).length;
      expect(interactiveCount).toBeLessThanOrEqual(1);
      const totalWeight = state.weights.reduce((acc, w) => acc + w, 0);
      expect(totalWeight).toBeGreaterThan(0.7);
    }
  });

  it('computes accurate chapter jump targets matching all 4 beat indices', () => {
    const containerTop = 80;
    const containerHeight = 3600;
    const viewportHeight = 1000;

    ([0, 1, 2, 3] as const).forEach((beatIndex) => {
      const targetY = getBeatTargetScrollY(containerTop, containerHeight, viewportHeight, beatIndex);
      const rectTopAtTarget = containerTop - targetY;
      const derivedProgress = computeScrollProgress(rectTopAtTarget, containerHeight, viewportHeight);
      expect(derivedProgress).toBeCloseTo(BEAT_ANCHOR_PROGRESS[beatIndex], 2);
      expect(evaluateCinematicFrame(derivedProgress).activeBeatIndex).toBe(beatIndex);
    });
  });

  it('computes bounded cover-crop rectangles without overflowing source image bounds', () => {
    const desktopCrop = computeCoverCrop(1376, 768, 1440, 900, 0.56, 0.5, 1.08, -0.02, 0.01);
    expect(desktopCrop.sx).toBeGreaterThanOrEqual(0);
    expect(desktopCrop.sy).toBeGreaterThanOrEqual(0);
    expect(desktopCrop.sx + desktopCrop.sw).toBeLessThanOrEqual(1376.001);
    expect(desktopCrop.sy + desktopCrop.sh).toBeLessThanOrEqual(768.001);
  });
});
