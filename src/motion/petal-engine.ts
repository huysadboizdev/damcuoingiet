export type PetalTone = 'blush' | 'rose' | 'ivory' | 'champagne';

export interface Petal {
  x: number;
  y: number;
  size: number;
  vy: number;
  vx: number;
  rotation: number;
  spin: number;
  swayPhase: number;
  swayAmp: number;
  swayFreq: number;
  opacity: number;
  tone: PetalTone;
  spriteIndex: number;
}

const TONES: readonly PetalTone[] = ['blush', 'blush', 'ivory', 'rose', 'champagne'];

const TONE_PALETTES: Record<PetalTone, { inner: string; outer: string }> = {
  blush: { inner: '#FCE6EA', outer: '#E5A8B5' },
  rose: { inner: '#F6CFD8', outer: '#D48C9A' },
  ivory: { inner: '#FFFDF9', outer: '#EEDDCB' },
  champagne: { inner: '#FAF0DC', outer: '#D9BC84' },
};

/**
 * Computes a visually balanced petal density scaled to viewport width.
 */
export function computePetalCount(viewportWidth: number): number {
  const scaled = Math.round(viewportWidth / 42);
  return Math.max(18, Math.min(36, scaled));
}

/**
 * Creates a single peony/rose petal with randomized physical parameters.
 */
export function createPetal(
  width: number,
  height: number,
  rng: () => number = Math.random,
  spawnAtTop = false,
  spriteCount = 3
): Petal {
  const safeWidth = Math.max(width, 320);
  const safeHeight = Math.max(height, 480);
  const size = 10 + rng() * 10;
  const safeSprites = Math.max(1, spriteCount);

  return {
    x: rng() * safeWidth,
    y: spawnAtTop ? -(20 + rng() * 140) : rng() * safeHeight,
    size,
    vy: 26 + rng() * 34,
    vx: -8 + rng() * 16,
    rotation: rng() * Math.PI * 2,
    spin: (rng() - 0.5) * 1.35,
    swayPhase: rng() * Math.PI * 2,
    swayAmp: 12 + rng() * 20,
    swayFreq: 0.7 + rng() * 0.9,
    opacity: 0.62 + rng() * 0.3,
    tone: TONES[Math.floor(rng() * TONES.length)],
    spriteIndex: Math.min(safeSprites - 1, Math.floor(rng() * safeSprites)),
  };
}

/**
 * Advances all petals over elapsed seconds `dt` and recycles off-bottom petals.
 */
export function stepPetals(
  petals: Petal[],
  dt: number,
  width: number,
  height: number,
  elapsedSeconds: number,
  paused: boolean,
  rng: () => number = Math.random
): void {
  if (paused || dt <= 0) {
    return;
  }

  const clampedDt = Math.min(dt, 0.08);
  const margin = 36;

  for (const petal of petals) {
    const breeze = Math.sin(elapsedSeconds * petal.swayFreq + petal.swayPhase) * petal.swayAmp;
    petal.x += (petal.vx + breeze) * clampedDt;
    petal.y += petal.vy * clampedDt;
    petal.rotation += petal.spin * clampedDt;

    if (petal.y > height + margin) {
      petal.y = -(14 + rng() * 36);
      petal.x = rng() * Math.max(width, 320);
    }

    if (petal.x < -margin) {
      petal.x = width + margin * 0.5;
    } else if (petal.x > width + margin) {
      petal.x = -margin * 0.5;
    }
  }
}

export class PetalCanvasEngine {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D | null;
  private readonly sprites: HTMLImageElement[] = [];
  private petals: Petal[] = [];
  private rafId: number | null = null;
  private lastTimestamp = 0;
  private elapsedSeconds = 0;
  private width = 0;
  private height = 0;
  private userPaused = false;
  private documentHidden = false;

  constructor(
    canvas: HTMLCanvasElement,
    startPaused = false,
    petalSpriteUrls: string[] = []
  ) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.userPaused = startPaused;

    for (const url of petalSpriteUrls) {
      const img = new Image();
      img.decoding = 'async';
      img.src = url;
      this.sprites.push(img);
    }

    this.resize();
    this.bindEvents();
  }

  public isPaused(): boolean {
    return this.userPaused;
  }

  public setPaused(paused: boolean): void {
    this.userPaused = paused;
    if (paused) {
      this.stopLoop();
      this.clearCanvas();
    } else {
      this.lastTimestamp = 0;
      this.startLoop();
    }
  }

  public burst(extraCount = 14): void {
    if (this.userPaused) {
      return;
    }
    const maxCap = 52;
    const available = Math.max(0, maxCap - this.petals.length);
    const toAdd = Math.min(extraCount, available);
    const spriteCount = Math.max(1, this.sprites.length);
    for (let i = 0; i < toAdd; i += 1) {
      const petal = createPetal(this.width, this.height, Math.random, true, spriteCount);
      petal.vy *= 1.25;
      this.petals.push(petal);
    }
  }

  public start(): void {
    if (!this.userPaused) {
      this.startLoop();
    }
  }

  public destroy(): void {
    this.stopLoop();
    window.removeEventListener('resize', this.handleResize);
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.handleResize, { passive: true });
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
  }

  private readonly handleResize = (): void => {
    this.resize();
  };

  private readonly handleVisibilityChange = (): void => {
    this.documentHidden = document.hidden;
    if (this.documentHidden) {
      this.stopLoop();
    } else if (!this.userPaused) {
      this.lastTimestamp = 0;
      this.startLoop();
    }
  };

  private resize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;

    this.canvas.width = Math.round(this.width * dpr);
    this.canvas.height = Math.round(this.height * dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;

    if (this.ctx) {
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    const desiredCount = computePetalCount(this.width);
    const spriteCount = Math.max(1, this.sprites.length);
    if (this.petals.length === 0) {
      this.petals = Array.from({ length: desiredCount }, () =>
        createPetal(this.width, this.height, Math.random, false, spriteCount)
      );
    } else if (this.petals.length < desiredCount) {
      while (this.petals.length < desiredCount) {
        this.petals.push(createPetal(this.width, this.height, Math.random, true, spriteCount));
      }
    } else if (this.petals.length > desiredCount + 12) {
      this.petals.length = desiredCount;
    }
  }

  private startLoop(): void {
    if (this.rafId !== null || this.userPaused || this.documentHidden) {
      return;
    }
    this.rafId = window.requestAnimationFrame(this.tick);
  }

  private stopLoop(): void {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private clearCanvas(): void {
    if (!this.ctx) {
      return;
    }
    this.ctx.clearRect(0, 0, this.width, this.height);
  }

  private readonly tick = (timestamp: number): void => {
    if (this.userPaused || this.documentHidden) {
      this.rafId = null;
      return;
    }

    if (this.lastTimestamp === 0) {
      this.lastTimestamp = timestamp;
    }
    const dt = (timestamp - this.lastTimestamp) / 1000;
    this.lastTimestamp = timestamp;
    this.elapsedSeconds += Math.min(dt, 0.08);

    stepPetals(this.petals, dt, this.width, this.height, this.elapsedSeconds, false);
    this.draw();

    this.rafId = window.requestAnimationFrame(this.tick);
  };

  private draw(): void {
    const ctx = this.ctx;
    if (!ctx) {
      return;
    }

    ctx.clearRect(0, 0, this.width, this.height);

    for (const petal of this.petals) {
      const flutter = 0.58 + 0.42 * Math.cos(this.elapsedSeconds * 2.1 + petal.swayPhase);
      const sprite =
        this.sprites.length > 0 ? this.sprites[petal.spriteIndex % this.sprites.length] : null;

      ctx.save();
      ctx.translate(petal.x, petal.y);
      ctx.rotate(petal.rotation);
      ctx.scale(flutter, 1);
      ctx.globalAlpha = petal.opacity;

      if (sprite && sprite.complete && sprite.naturalWidth > 0) {
        const drawSize = petal.size * 1.95;
        ctx.drawImage(sprite, -drawSize * 0.5, -drawSize * 0.5, drawSize, drawSize);
      } else {
        const palette = TONE_PALETTES[petal.tone];
        const s = petal.size;
        const grad = ctx.createRadialGradient(0, -s * 0.15, s * 0.1, 0, 0, s);
        grad.addColorStop(0, palette.inner);
        grad.addColorStop(1, palette.outer);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(0, -s * 0.75);
        ctx.bezierCurveTo(s * 0.78, -s * 0.9, s * 0.95, s * 0.25, 0, s * 0.8);
        ctx.bezierCurveTo(-s * 0.95, s * 0.25, -s * 0.78, -s * 0.9, 0, -s * 0.75);
        ctx.closePath();
        ctx.fill();
      }

      ctx.restore();
    }
  }
}
