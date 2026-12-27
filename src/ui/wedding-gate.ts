import type { ImageAsset } from '../config/wedding.config';

const SVG_NS = 'http://www.w3.org/2000/svg';
let gateUidCounter = 0;

export type WeddingGateVariant = 'hero' | 'gallery-portrait' | 'gallery-arch';
export type GateFloralSide = 'left' | 'right';

export interface WeddingGateOptions {
  variant: WeddingGateVariant;
  slotContent: HTMLElement;
  floralAsset: ImageAsset;
  floralSide?: GateFloralSide;
}

interface GateIds {
  voile: string;
  voileSheen: string;
  gold: string;
  glow: string;
}

function svgEl<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number>,
  children: SVGElement[] = []
): SVGElementTagNameMap[K] {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attrs)) {
    node.setAttribute(key, String(value));
  }
  for (const child of children) {
    node.append(child);
  }
  return node;
}

function createGateDefs(ids: GateIds): SVGDefsElement {
  return svgEl('defs', {}, [
    svgEl(
      'linearGradient',
      { id: ids.voile, x1: '0%', y1: '0%', x2: '100%', y2: '100%' },
      [
        svgEl('stop', { offset: '0%', 'stop-color': '#fcf6ec', 'stop-opacity': '0.94' }),
        svgEl('stop', { offset: '55%', 'stop-color': '#f0dfca', 'stop-opacity': '0.78' }),
        svgEl('stop', { offset: '100%', 'stop-color': '#e6ceb0', 'stop-opacity': '0.62' }),
      ]
    ),
    svgEl(
      'linearGradient',
      { id: ids.voileSheen, x1: '0%', y1: '0%', x2: '100%', y2: '100%' },
      [
        svgEl('stop', { offset: '0%', 'stop-color': '#faf2e5', 'stop-opacity': '0.88' }),
        svgEl('stop', { offset: '52%', 'stop-color': '#efe0c8', 'stop-opacity': '0.72' }),
        svgEl('stop', { offset: '100%', 'stop-color': '#e4ceb1', 'stop-opacity': '0.52' }),
      ]
    ),
    svgEl(
      'linearGradient',
      { id: ids.gold, x1: '0%', y1: '0%', x2: '100%', y2: '100%' },
      [
        svgEl('stop', { offset: '0%', 'stop-color': '#e5c787' }),
        svgEl('stop', { offset: '38%', 'stop-color': '#c8a25a' }),
        svgEl('stop', { offset: '70%', 'stop-color': '#9a7836' }),
        svgEl('stop', { offset: '100%', 'stop-color': '#d7b777' }),
      ]
    ),
    svgEl('radialGradient', { id: ids.glow, cx: '50%', cy: '50%', r: '50%' }, [
      svgEl('stop', { offset: '0%', 'stop-color': '#fff9e6', 'stop-opacity': '0.95' }),
      svgEl('stop', { offset: '45%', 'stop-color': '#f0cf88', 'stop-opacity': '0.5' }),
      svgEl('stop', { offset: '100%', 'stop-color': '#c8a25a', 'stop-opacity': '0' }),
    ]),
  ]);
}

function createHeroGateSvg(ids: GateIds): SVGSVGElement {
  const rungsLeft = [224, 272, 320, 368, 416, 464].map((y) =>
    svgEl('line', {
      x1: 24,
      y1: y,
      x2: 34,
      y2: y,
      stroke: `url(#${ids.gold})`,
      'stroke-width': 0.9,
      opacity: '0.52',
    })
  );
  const rungsRight = [224, 272, 320, 368, 416, 464].map((y) =>
    svgEl('line', {
      x1: 366,
      y1: y,
      x2: 376,
      y2: y,
      stroke: `url(#${ids.gold})`,
      'stroke-width': 0.9,
      opacity: '0.52',
    })
  );

  // Warm fairy-light pinpoints nestled evenly along the upper semicircular rail (R = 171)
  const fairyLights = [
    [51.9, 114.5],
    [90.0, 69.0],
    [141.5, 39.3],
    [200.0, 29.0],
    [258.5, 39.3],
    [310.0, 69.0],
    [348.1, 114.5],
  ].flatMap(([cx, cy]) => [
    svgEl('circle', { cx, cy, r: 5.5, fill: `url(#${ids.glow})`, opacity: '0.72' }),
    svgEl('circle', { cx, cy, r: 1.4, fill: '#fffdf7', opacity: '0.94' }),
  ]);

  return svgEl(
    'svg',
    {
      class: 'wedding-gate__backdrop',
      viewBox: '0 0 400 500',
      preserveAspectRatio: 'none',
      'aria-hidden': 'true',
      focusable: 'false',
    },
    [
      createGateDefs(ids),
      // Twin champagne trellis gate pillars + semicircular arch
      svgEl('path', {
        d: 'M 24 480 L 24 200 A 176 176 0 0 1 376 200 L 376 480',
        fill: 'none',
        stroke: `url(#${ids.gold})`,
        'stroke-width': 1.7,
      }),
      svgEl('path', {
        d: 'M 34 480 L 34 200 A 166 166 0 0 1 366 200 L 366 480',
        fill: 'none',
        stroke: `url(#${ids.gold})`,
        'stroke-width': 1.05,
        opacity: '0.74',
      }),
      ...rungsLeft,
      ...rungsRight,

      // Stepped pillar plinth bar anchoring bottom of wedding gate
      svgEl('path', {
        d: 'M 14 481 L 386 481 M 20 486 L 380 486',
        fill: 'none',
        stroke: `url(#${ids.gold})`,
        'stroke-width': 1.4,
        'stroke-linecap': 'round',
        opacity: '0.82',
      }),
      svgEl('rect', {
        x: 18,
        y: 477,
        width: 22,
        height: 4,
        rx: 1.5,
        fill: `url(#${ids.gold})`,
        opacity: '0.68',
      }),
      svgEl('rect', {
        x: 360,
        y: 477,
        width: 22,
        height: 4,
        rx: 1.5,
        fill: `url(#${ids.gold})`,
        opacity: '0.68',
      }),

      // Apex filigree diamond & delicate laurel crest at top center
      svgEl('path', {
        d: 'M 200 24 Q 184 14 166 22 M 200 24 Q 216 14 234 22',
        fill: 'none',
        stroke: `url(#${ids.gold})`,
        'stroke-width': 1.2,
        'stroke-linecap': 'round',
        opacity: '0.85',
      }),
      svgEl('path', {
        d: 'M 200 10 L 205 18 L 200 26 L 195 18 Z',
        fill: `url(#${ids.voile})`,
        stroke: `url(#${ids.gold})`,
        'stroke-width': 1.15,
      }),

      // Upper arch sheer voile swags visibly framing the reception canopy without blocking center photo
      svgEl('path', {
        d: 'M 199 25 C 140 24, 78 56, 30 146 C 58 106, 126 58, 198 37 Z',
        fill: `url(#${ids.voile})`,
        stroke: 'rgba(186, 150, 96, 0.34)',
        'stroke-width': 0.7,
        opacity: '0.95',
      }),
      svgEl('path', {
        d: 'M 201 25 C 260 24, 322 56, 370 146 C 342 106, 274 58, 202 37 Z',
        fill: `url(#${ids.voile})`,
        stroke: 'rgba(186, 150, 96, 0.34)',
        'stroke-width': 0.7,
        opacity: '0.95',
      }),
      svgEl('path', {
        d: 'M 196 31 C 140 35, 86 68, 40 132 M 195 34 C 145 43, 98 76, 52 126 M 204 31 C 260 35, 314 68, 360 132 M 205 34 C 255 43, 302 76, 348 126',
        fill: 'none',
        stroke: 'rgba(255, 255, 255, 0.85)',
        'stroke-width': 0.9,
        opacity: '0.84',
      }),

      // Flowing side chiffon curtains gathered softly at waist tie-backs
      svgEl('path', {
        d: 'M 36 122 C 14 166, 8 242, 26 316 C 14 372, 11 432, 13 479 L 44 479 C 42 432, 40 370, 35 316 C 48 245, 45 168, 36 122 Z',
        fill: `url(#${ids.voileSheen})`,
        stroke: 'rgba(186, 150, 96, 0.36)',
        'stroke-width': 0.85,
      }),
      svgEl('path', {
        d: 'M 364 122 C 386 166, 392 242, 374 316 C 386 372, 389 432, 387 479 L 356 479 C 358 432, 360 370, 365 316 C 352 245, 355 168, 364 122 Z',
        fill: `url(#${ids.voileSheen})`,
        stroke: 'rgba(186, 150, 96, 0.36)',
        'stroke-width': 0.85,
      }),

      // Delicate curtain silk fold ribs & champagne silk waist tie-backs
      svgEl('path', {
        d: 'M 21 186 Q 19 252 29 316 Q 21 390 23 477 M 31 178 Q 29 250 32 316 Q 34 392 35 477 M 379 186 Q 381 252 371 316 Q 379 390 377 477 M 369 178 Q 371 250 368 316 Q 366 392 365 477',
        fill: 'none',
        stroke: 'rgba(255, 255, 255, 0.78)',
        'stroke-width': 0.8,
        opacity: '0.78',
      }),
      svgEl('path', {
        d: 'M 17 314 Q 29 322 41 314 M 28 318 L 20 345 M 31 318 L 36 342',
        fill: 'none',
        stroke: `url(#${ids.gold})`,
        'stroke-width': 1.45,
        'stroke-linecap': 'round',
        opacity: '0.9',
      }),
      svgEl('path', {
        d: 'M 383 314 Q 371 322 359 314 M 372 318 L 380 345 M 369 318 L 364 342',
        fill: 'none',
        stroke: `url(#${ids.gold})`,
        'stroke-width': 1.45,
        'stroke-linecap': 'round',
        opacity: '0.9',
      }),

      ...fairyLights,
    ]
  );
}

function createGalleryGateSvg(
  ids: GateIds,
  isPortrait: boolean,
  floralSide: GateFloralSide
): SVGSVGElement {
  const viewBox = isPortrait ? '0 0 320 400' : '0 0 400 300';
  const outerPath = isPortrait
    ? 'M 16 383 L 16 162 A 144 144 0 0 1 304 162 L 304 383'
    : 'M 22 285 L 22 86 A 178 64.5 0 0 1 378 86 L 378 285';
  const innerPath = isPortrait
    ? 'M 21 383 L 21 162 A 139 139 0 0 1 299 162 L 299 383'
    : 'M 27 285 L 27 84 A 173 60 0 0 1 373 84 L 373 285';
  const plinthLine = isPortrait ? 'M 10 384 L 310 384' : 'M 14 286 L 386 286';
  const apexX = isPortrait ? 160 : 200;
  const apexY = isPortrait ? 18 : 21;

  // Whisper-light top-corner silk swag only on the non-floral shoulder for airy balance
  const swagPath = isPortrait
    ? floralSide === 'left'
      ? 'M 162 19 C 216 18, 268 46, 300 108 C 276 74, 224 44, 162 28 Z'
      : 'M 158 19 C 104 18, 52 46, 20 108 C 44 74, 96 44, 158 28 Z'
    : floralSide === 'left'
      ? 'M 202 22 C 268 23, 328 38, 372 74 C 334 52, 272 36, 202 30 Z'
      : 'M 198 22 C 132 23, 72 38, 28 74 C 66 52, 128 36, 198 30 Z';

  return svgEl(
    'svg',
    {
      class: 'wedding-gate__backdrop',
      viewBox,
      preserveAspectRatio: 'none',
      'aria-hidden': 'true',
      focusable: 'false',
    },
    [
      createGateDefs(ids),
      svgEl('path', {
        d: outerPath,
        fill: 'none',
        stroke: `url(#${ids.gold})`,
        'stroke-width': 1.35,
        opacity: '0.84',
      }),
      svgEl('path', {
        d: innerPath,
        fill: 'none',
        stroke: `url(#${ids.gold})`,
        'stroke-width': 0.85,
        opacity: '0.52',
      }),
      svgEl('path', {
        d: plinthLine,
        fill: 'none',
        stroke: `url(#${ids.gold})`,
        'stroke-width': 1.25,
        'stroke-linecap': 'round',
        opacity: '0.72',
      }),
      svgEl('path', {
        d: swagPath,
        fill: `url(#${ids.voile})`,
        stroke: 'rgba(186, 150, 96, 0.28)',
        'stroke-width': 0.65,
        opacity: '0.86',
      }),
      svgEl('circle', {
        cx: apexX,
        cy: apexY,
        r: 2.3,
        fill: `url(#${ids.gold})`,
        opacity: '0.82',
      }),
    ]
  );
}

function createFloralAccent(floralAsset: ImageAsset, roleClass: string, isLazy: boolean): HTMLImageElement {
  const img = document.createElement('img');
  img.className = `wedding-gate__floral ${roleClass}`;
  img.src = floralAsset.src;
  img.alt = '';
  img.setAttribute('aria-hidden', 'true');
  img.width = floralAsset.width;
  img.height = floralAsset.height;
  img.decoding = 'async';
  if (isLazy) {
    img.loading = 'lazy';
  }
  return img;
}

/**
 * Wraps portrait or gallery media in a delicate floral garden wedding gate with
 * champagne arch rails, sheer chiffon drapes, and real floral corner accents.
 */
export function createWeddingGate({
  variant,
  slotContent,
  floralAsset,
  floralSide = 'left',
}: WeddingGateOptions): HTMLElement {
  const uid = ++gateUidCounter;
  const ids: GateIds = {
    voile: `gate-voile-${uid}`,
    voileSheen: `gate-voile-sheen-${uid}`,
    gold: `gate-gold-${uid}`,
    glow: `gate-glow-${uid}`,
  };

  const isHero = variant === 'hero';
  // Use phrasing `<span>` elements when inside gallery `<button>` triggers to keep HTML valid.
  const tagName = isHero ? 'div' : 'span';

  const gate = document.createElement(tagName);
  gate.className = isHero
    ? 'wedding-gate wedding-gate--hero hero__portrait-frame hero__wedding-gate'
    : `wedding-gate wedding-gate--gallery wedding-gate--${variant}`;

  const stage = document.createElement(tagName);
  stage.className = 'wedding-gate__stage';

  const aperture = document.createElement(tagName);
  aperture.className = 'wedding-gate__window';
  aperture.append(slotContent);

  if (isHero) {
    stage.append(
      aperture,
      createHeroGateSvg(ids),
      createFloralAccent(floralAsset, 'wedding-gate__floral--shoulder-left', false),
      createFloralAccent(floralAsset, 'wedding-gate__floral--shoulder-right', false),
      createFloralAccent(floralAsset, 'wedding-gate__floral--plinth-left', true),
      createFloralAccent(floralAsset, 'wedding-gate__floral--plinth-right', true)
    );
  } else {
    const isPortrait = variant === 'gallery-portrait';
    stage.append(
      aperture,
      createGalleryGateSvg(ids, isPortrait, floralSide),
      createFloralAccent(floralAsset, `wedding-gate__floral--gallery-${floralSide}`, true)
    );
  }

  gate.append(stage);
  return gate;
}
