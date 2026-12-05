import { describe, expect, it } from 'vitest';
import { getProductRevealFrame } from './product-reveal-timeline';

describe('product phone story choreography', () => {
  it('starts with the full photo and no ghost phone', () => {
    const first = getProductRevealFrame(0);
    expect(first.launch).toBe(0);
    expect(first.detailsOpacity).toBe(0);
    expect(first.copyOpacity).toBe(1);
  });
  it('holds two distinct, readable text slides before starting any zoom', () => {
    for (const progress of [0, .09, .17]) {
      const pose = getProductRevealFrame(progress);
      expect(pose.messageMix).toBe(0);
      expect(pose.launch).toBe(0);
      expect(pose.copyOpacity).toBe(1);
    }
    for (const progress of [.24, .33, .42]) {
      const pose = getProductRevealFrame(progress);
      expect(pose.messageMix).toBe(1);
      expect(pose.launch).toBe(0);
      expect(pose.copyOpacity).toBe(1);
      expect(pose.introScrim).toBe(1);
    }
  });
  it('does not enlarge interface text while the phone is zooming out', () => {
    for (let i = 0; i <= 1000; i++) {
      const pose = getProductRevealFrame(i / 1000);
      if (pose.detailsOpacity > 0) expect(pose.launch).toBe(1);
      if (pose.launch < 1) expect(pose.detailsOpacity).toBe(0);
    }
  });
  it('runs the additional scenes only after the whole phone has landed', () => {
    for (let i = 0; i <= 1000; i++) {
      const pose = getProductRevealFrame(i / 1000);
      if (pose.scenes.slice(1).some(value => value > 0)) {
        expect(pose.launch).toBe(1);
        expect(pose.detailsOpacity).toBe(1);
      }
      expect(pose.scenes.reduce((sum, value) => sum + value, 0)).toBeCloseTo(1, 10);
      expect(pose.scenes.every(value => value >= 0 && value <= 1)).toBe(true);
    }
  });
  it.each([[.72, 0], [.81, 1], [.9, 2], [1, 3]])('holds a readable screen at progress %s', (progress, scene) => {
    const pose = getProductRevealFrame(progress);
    expect(pose.scene).toBe(scene);
    expect(pose.scenes[scene]).toBe(1);
    expect(pose.offsets[scene]).toBeCloseTo(0, 10);
  });
  it('keeps text away from the middle of the photo landing', () => {
    expect(getProductRevealFrame(.55).copyOpacity).toBe(0);
    expect(getProductRevealFrame(.55).introScrim).toBe(0);
    expect(getProductRevealFrame(.55).detailsOpacity).toBe(0);
  });
  it('reverses deterministically without stale scene or opacity state', () => {
    const samples = [0, .15, .33, .4, .49, .57, .67, .75, .85, .95, 1];
    const forward = samples.map(getProductRevealFrame);
    for (let i = samples.length - 1; i >= 0; i--) expect(getProductRevealFrame(samples[i])).toEqual(forward[i]);
  });
});
