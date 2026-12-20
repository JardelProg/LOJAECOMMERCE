/**
 * Pure math and physics helpers for the 3D curved cylindrical Wardrobe drum carousel,
 * decoupled from React/DOM for deterministic unit testing.
 */

export type WardrobeRow = 'tops' | 'bottoms' | 'shoes';

export interface RowLayout {
  cy: number;
  w: number;
  h: number;
  step: number;
  align: 'bottom' | 'top' | 'center';
}

export interface DrumItemTransform {
  x: number;
  scale: number;
  op: number;
  blur: number;
  rot: number;
  z: number;
  visible: boolean;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Shortest signed modular distance on a circular reel of length `count`. */
export function wrapDelta(delta: number, count: number): number {
  if (count <= 0) return 0;
  let wrapped = ((delta % count) + count) % count;
  if (wrapped >= count / 2) {
    wrapped -= count;
  }
  return wrapped;
}

/** Cubic ease-out used for single-row step & fit-sync transitions. */
export function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3;
}

/** Slight overshoot ease-out-back used for slot-machine Shuffle spins. */
export function easeOutBack(t: number, overshoot = 0.7): number {
  return 1 + (overshoot + 1) * (t - 1) ** 3 + overshoot * (t - 1) ** 2;
}

/** Darken an RGB or hex colour by a ratio (0..1) to produce subtle background wordmarks. */
export function darkenColour(colour: string, amount: number): string {
  let r = 240;
  let g = 236;
  let b = 228;

  const rgbMatch = /rgba?\(([^)]+)\)/.exec(colour || '');
  if (rgbMatch) {
    const parts = rgbMatch[1].split(',').map((part) => parseFloat(part));
    if (parts.length >= 3 && parts.every((n) => Number.isFinite(n))) {
      [r, g, b] = parts;
    }
  } else {
    let hex = (colour || '#ffffff').replace('#', '');
    if (hex.length === 3) {
      hex = hex
        .split('')
        .map((ch) => ch + ch)
        .join('');
    }
    const parsed = parseInt(hex.slice(0, 6), 16);
    if (!Number.isNaN(parsed)) {
      r = (parsed >> 16) & 255;
      g = (parsed >> 8) & 255;
      b = parsed & 255;
    }
  }

  const dr = Math.round(clamp(r * (1 - amount), 0, 255));
  const dg = Math.round(clamp(g * (1 - amount), 0, 255));
  const db = Math.round(clamp(b * (1 - amount), 0, 255));
  return `rgb(${dr}, ${dg}, ${db})`;
}

/**
 * Exact responsive layout geometry for each of the 3 stacked Wardrobe reels
 * (tops overlap slightly above bottoms; shoes sit grounded beneath).
 */
export function computeRowLayout(
  row: WardrobeRow,
  width: number,
  height: number,
  options: {
    topInset?: number;
    topSpace?: number;
    topSpaceMobile?: number;
    showBar?: boolean;
    lookScale?: number;
    spacing?: number;
  } = {}
): RowLayout {
  const isMobile = width < 640;
  const topInset = options.topInset ?? 0.11;
  const topSpace = options.topSpace ?? 112;
  const topSpaceMobile = options.topSpaceMobile ?? 92;
  const showBar = options.showBar ?? true;
  const lookScale = clamp(options.lookScale ?? 1, 0.5, 1.3);
  const spacing = clamp(options.spacing ?? 1, 0.6, 1.8);

  const topPad = Math.max(
    height * clamp(topInset, 0, 0.4),
    isMobile ? topSpaceMobile : topSpace
  );
  const bottomPad = showBar ? (isMobile ? 132 : 112) : height * 0.04;
  const stackHeight = Math.max(120, height - topPad - bottomPad) * lookScale;
  const startY = topPad + (height - topPad - bottomPad - stackHeight) / 2;

  if (row === 'tops') {
    const h = stackHeight * 0.42;
    const w = Math.min(h * 0.92, width * (isMobile ? 0.46 : 0.3));
    return {
      cy: startY + h / 2,
      w,
      h,
      step: w * (isMobile ? 1.02 : 1.18) * spacing,
      align: 'bottom',
    };
  }

  if (row === 'bottoms') {
    const h = stackHeight * 0.47;
    const w = Math.min(h * 0.7, width * (isMobile ? 0.36 : 0.26));
    return {
      cy: startY + stackHeight * 0.385 + h / 2,
      w,
      h,
      step: w * (isMobile ? 1.16 : 1.4) * spacing,
      align: 'top',
    };
  }

  const h = stackHeight * 0.13;
  const w = Math.min(h * 2.4, width * (isMobile ? 0.44 : 0.2));
  return {
    cy: startY + stackHeight * 0.855 + h / 2,
    w,
    h,
    step: w * (isMobile ? 0.9 : 1.08) * spacing,
    align: 'center',
  };
}

/**
 * Exact 3D cylindrical drum transform for an item at circular offset `delta`
 * relative to the active center index.
 */
export function computeDrumItem(
  delta: number,
  layout: RowLayout,
  velocity: number,
  options: { curve?: number; sideBlur?: number } = {}
): DrumItemTransform {
  const curve = 0.34 * clamp(options.curve ?? 1, 0, 2.5) + 1e-4;
  const sideBlur = options.sideBlur ?? 2.4;

  const angle = delta * curve;
  const radius = layout.step / curve;
  const inArc = Math.abs(angle) < 1.45;
  const clampedAngle = clamp(angle, -1.5, 1.5);

  const x = radius * Math.sin(clampedAngle);
  const zDepth = radius * (Math.cos(clampedAngle) - 1);
  const focal = radius * 2.6 + 400;
  const perspectiveScale = focal / (focal - zDepth);

  const absDelta = Math.abs(delta);
  const baseScale =
    absDelta < 1 ? 1 - 0.3 * absDelta : 0.7 - 0.06 * (absDelta - 1);
  const op = inArc
    ? clamp(1.25 - absDelta * 0.22, 0, 1) *
      clamp((1.45 - Math.abs(angle)) / 0.25, 0, 1)
    : 0;
  const blur =
    clamp(absDelta, 0, 2.5) * sideBlur + clamp(Math.abs(velocity) * 0.32, 0, 5.5);

  return {
    x,
    scale: perspectiveScale * baseScale,
    op,
    blur,
    rot: angle === 0 ? 0 : -angle * 22,
    z: Math.round(100 - absDelta * 10),
    visible: op > 0.001,
  };
}

/** Compute the layered z-index so tops overlap bottoms and shoes sit between them. */
export function getRowZIndex(row: WardrobeRow, baseZ: number): number {
  if (row === 'tops') return baseZ + 200;
  if (row === 'shoes') return baseZ + 100;
  return baseZ;
}
