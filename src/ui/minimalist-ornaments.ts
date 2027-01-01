const SVG_NS = 'http://www.w3.org/2000/svg';
let ornamentUidCounter = 0;

export function nextSvgUid(prefix: string): string {
  ornamentUidCounter += 1;
  return `${prefix}-${ornamentUidCounter}`;
}

export function svgEl<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number>,
  children: Array<SVGElement | string> = []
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

export interface FramedHeadingOptions {
  tagName?: 'h2' | 'p';
  headingId?: string;
  variant?: 'light' | 'dark';
  align?: 'center' | 'left';
  withReveal?: boolean;
}

/**
 * Renders an editorial framed heading (`• TITLE •`) flanked by thin horizontal rules
 * and an italic muted subtitle underneath.
 */
export function createFramedHeading(
  title: string,
  subtitle: string,
  options: FramedHeadingOptions = {}
): HTMLDivElement {
  const {
    tagName = 'h2',
    headingId,
    variant = 'light',
    align = 'center',
    withReveal = true,
  } = options;

  const wrapper = document.createElement('div');
  wrapper.className = `framed-heading framed-heading--${variant} framed-heading--${align}`;
  if (withReveal) {
    wrapper.setAttribute('data-reveal', '');
  }

  const row = document.createElement('div');
  row.className = 'framed-heading__band';

  const dotLeft = document.createElement('span');
  dotLeft.className = 'framed-heading__dot';
  dotLeft.setAttribute('aria-hidden', 'true');

  const frame = document.createElement('div');
  frame.className = 'framed-heading__frame';

  const titleEl = document.createElement(tagName);
  titleEl.className = 'framed-heading__title';
  if (headingId) {
    titleEl.id = headingId;
  }
  titleEl.textContent = title;
  frame.append(titleEl);

  const dotRight = document.createElement('span');
  dotRight.className = 'framed-heading__dot';
  dotRight.setAttribute('aria-hidden', 'true');

  row.append(dotLeft, frame, dotRight);
  wrapper.append(row);

  if (subtitle.trim().length > 0) {
    const subEl = document.createElement('p');
    subEl.className = 'framed-heading__subtitle';
    subEl.textContent = subtitle;
    wrapper.append(subEl);
  }

  return wrapper;
}

/**
 * Renders a minimalist warm-cream placeholder box with geometric diamond emblem.
 */
export function createPlaceholderBox(label: string, variantClass: string): HTMLSpanElement {
  const box = document.createElement('span');
  box.className = `photo-placeholder ${variantClass}`;

  const mark = document.createElement('span');
  mark.className = 'photo-placeholder__mark';
  mark.setAttribute('aria-hidden', 'true');
  mark.textContent = '◇';

  const text = document.createElement('span');
  text.className = 'photo-placeholder__label';
  text.textContent = label;

  box.append(mark, text);
  return box;
}

/**
 * Minimalist horizontal rule centered on an antique bronze diamond.
 */
export function createGeometricDivider(compact = false): HTMLDivElement {
  const divider = document.createElement('div');
  divider.className = compact ? 'geo-divider geo-divider--compact' : 'geo-divider';
  divider.setAttribute('aria-hidden', 'true');

  const mark = document.createElement('span');
  mark.className = 'geo-divider__mark';
  mark.textContent = '◆';

  divider.append(mark);
  return divider;
}

export interface CircularArcRingOptions {
  size: number;
  ringRadius: number;
  dottedRadius: number;
  topText: string;
  topRadius: number;
  bottomText?: string;
  bottomRadius?: number;
  bottomDotAnglesDeg?: number[];
  showCardinalDots?: boolean;
}

/**
 * Creates a crisp concentric geometric circular frame with curved SVG `<textPath>` typography
 * and cardinal/rim gold accent dots (strictly bird-free and flower-free).
 */
export function createCircularArcRingSvg(options: CircularArcRingOptions): SVGSVGElement {
  const {
    size,
    ringRadius,
    dottedRadius,
    topText,
    topRadius,
    bottomText,
    bottomRadius,
    bottomDotAnglesDeg = [],
    showCardinalDots = false,
  } = options;

  const center = size / 2;
  const topArcId = nextSvgUid('arc-top');
  const bottomArcId = bottomText ? nextSvgUid('arc-bot') : '';

  const defsChildren: SVGElement[] = [
    svgEl('path', {
      id: topArcId,
      d: `M ${center - topRadius},${center} A ${topRadius},${topRadius} 0 0,1 ${center + topRadius},${center}`,
    }),
  ];

  if (bottomText && bottomRadius) {
    defsChildren.push(
      svgEl('path', {
        id: bottomArcId,
        d: `M ${center - bottomRadius},${center} A ${bottomRadius},${bottomRadius} 0 0,0 ${center + bottomRadius},${center}`,
      })
    );
  }

  const children: SVGElement[] = [
    svgEl('defs', {}, defsChildren),
    // Outer sage hairline
    svgEl('circle', {
      cx: center,
      cy: center,
      r: ringRadius,
      fill: 'none',
      stroke: 'rgba(35, 70, 58, 0.34)',
      'stroke-width': 1,
    }),
    // Inner antique gold hairline
    svgEl('circle', {
      cx: center,
      cy: center,
      r: ringRadius - 4,
      fill: 'none',
      stroke: 'rgba(184, 149, 79, 0.45)',
      'stroke-width': 0.85,
    }),
    // Subtle dotted concentric guide
    svgEl('circle', {
      cx: center,
      cy: center,
      r: dottedRadius,
      fill: 'none',
      stroke: 'rgba(184, 149, 79, 0.65)',
      'stroke-width': 1.25,
      'stroke-dasharray': '1.2 7',
      'stroke-linecap': 'round',
    }),
    svgEl('text', { class: 'circle-ring__arc-text circle-ring__arc-text--top' }, [
      svgEl('textPath', { href: `#${topArcId}`, startOffset: '50%', 'text-anchor': 'middle' }, [
        topText,
      ]),
    ]),
  ];

  if (bottomText && bottomArcId) {
    children.push(
      svgEl('text', { class: 'circle-ring__arc-text circle-ring__arc-text--bottom' }, [
        svgEl('textPath', { href: `#${bottomArcId}`, startOffset: '50%', 'text-anchor': 'middle' }, [
          bottomText,
        ]),
      ])
    );
  }

  if (showCardinalDots) {
    const dotR = ringRadius + 10;
    const cardinalCoords = [
      [center, center - (ringRadius - 2)],
      [center - dotR, center],
      [center + dotR, center],
      [center, center + (ringRadius - 2)],
    ];
    for (const [cx, cy] of cardinalCoords) {
      children.push(
        svgEl('circle', {
          cx,
          cy,
          r: 2.4,
          fill: '#B8954F',
          opacity: '0.88',
        })
      );
    }
  }

  for (const angleDeg of bottomDotAnglesDeg) {
    const rad = (angleDeg * Math.PI) / 180;
    const cx = center + (ringRadius - 2) * Math.cos(rad);
    const cy = center + (ringRadius - 2) * Math.sin(rad);
    children.push(
      svgEl('circle', {
        cx: Number(cx.toFixed(1)),
        cy: Number(cy.toFixed(1)),
        r: 2.1,
        fill: '#B8954F',
        opacity: '0.85',
      })
    );
  }

  return svgEl(
    'svg',
    {
      class: 'circle-ring__svg',
      viewBox: `0 0 ${size} ${size}`,
      'aria-hidden': 'true',
      focusable: 'false',
    },
    children
  );
}

/**
 * Adds four delicate geometric L-bracket corners onto a double-bordered card (`aria-hidden`).
 */
export function attachCardCornerBrackets(card: HTMLElement): void {
  const positions = ['tl', 'tr', 'bl', 'br'] as const;
  for (const pos of positions) {
    const bracket = document.createElement('span');
    bracket.className = `double-card__corner double-card__corner--${pos}`;
    bracket.setAttribute('aria-hidden', 'true');
    card.append(bracket);
  }
}
