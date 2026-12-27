import { describe, expect, it } from 'vitest';
import {
  computePetalCount,
  createPetal,
  stepPetals,
  type Petal,
} from '../src/motion/petal-engine';

describe('computePetalCount', () => {
  it('scales petal count within responsive mobile and desktop bounds', () => {
    expect(computePetalCount(360)).toBe(18);
    expect(computePetalCount(1440)).toBe(34);
    expect(computePetalCount(2560)).toBe(36);
  });
});

describe('createPetal and stepPetals', () => {
  it('assigns deterministic spriteIndex across available real petal sprites', () => {
    const p0 = createPetal(800, 600, () => 0.1, false, 3);
    const p2 = createPetal(800, 600, () => 0.9, false, 3);

    expect(p0.spriteIndex).toBe(0);
    expect(p2.spriteIndex).toBe(2);
  });

  it('advances petal position downward with gentle wind sway', () => {
    const petal: Petal = createPetal(800, 600, () => 0.5);
    const startX = petal.x;
    const startY = petal.y;

    stepPetals([petal], 0.5, 800, 600, 1.0, false);

    expect(petal.y).toBeGreaterThan(startY);
    expect(petal.x).not.toBe(startX);
  });

  it('recycles petals back above the top edge when passing below the viewport', () => {
    const petal: Petal = {
      x: 200,
      y: 635,
      size: 14,
      vy: 60,
      vx: 10,
      rotation: 0,
      spin: 1,
      swayPhase: 0,
      swayAmp: 12,
      swayFreq: 1,
      opacity: 0.8,
      tone: 'blush',
      spriteIndex: 1,
    };

    stepPetals([petal], 0.5, 800, 600, 2.0, false);

    expect(petal.y).toBeLessThan(0);
  });

  it('does not mutate petal coordinates while paused', () => {
    const petal: Petal = {
      x: 150,
      y: 220,
      size: 12,
      vy: 45,
      vx: 8,
      rotation: 0.4,
      spin: 0.7,
      swayPhase: 1.2,
      swayAmp: 10,
      swayFreq: 1.5,
      opacity: 0.75,
      tone: 'ivory',
      spriteIndex: 0,
    };

    stepPetals([petal], 0.5, 800, 600, 3.0, true);

    expect(petal.x).toBe(150);
    expect(petal.y).toBe(220);
    expect(petal.rotation).toBe(0.4);
  });
});
