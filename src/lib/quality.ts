/**
 * How much the machine can be asked to do. Picked from hardware hints at start,
 * then lowered (never raised) if frames actually arrive late.
 */
export type Tier = 'high' | 'medium' | 'low' | 'static';

export const SETTINGS = {
  /** ratio: max device pixel ratio · pixels: render buffer cap · fps/idle: draw rate moving/at rest */
  high: { ratio: 1.5, pixels: 3_500_000, fps: 60, idle: 30 },
  medium: { ratio: 1.25, pixels: 2_000_000, fps: 60, idle: 30 },
  low: { ratio: 1, pixels: 900_000, fps: 30, idle: 12 },
  /** one still frame per station */
  static: { ratio: 1, pixels: 900_000, fps: 0, idle: 0 },
} as const;

export type Hints = { memory?: number; cores?: number; saveData?: boolean; desktop: boolean };

export function pickTier({ memory = 8, cores = 8, saveData, desktop }: Hints): Tier {
  if (saveData || memory <= 2 || cores <= 2) return 'low';
  if (memory <= 4 || cores <= 4 || !desktop) return 'medium';
  return 'high';
}

/** CPU rendering (no usable GPU): animating the city would stall the whole page. */
export const isSoftwareRenderer = (name: string) => /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);

export const isLite = (tier: Tier) => tier === 'low' || tier === 'static';

export const lower = (tier: Tier): Tier => (tier === 'high' ? 'medium' : tier === 'medium' ? 'low' : 'static');

/** Average gap between frames (ms) beyond which a tier is too heavy for this machine. */
const LIMIT = { high: 24, medium: 26, low: 45, static: Infinity };
const WINDOW = 60;
const WARMUP = 2500;

/** Feed it every frame gap; it says when to step down. */
export function createGovernor(startedAt: number) {
  let gaps: number[] = [];
  let quietUntil = startedAt + WARMUP;
  return (gap: number, now: number, tier: Tier) => {
    // Long gaps are tab switches and one-off pauses, not a slow machine.
    if (now < quietUntil || gap > 400) return false;
    gaps.push(gap);
    if (gaps.length < WINDOW) return false;
    const average = gaps.reduce((a, b) => a + b, 0) / gaps.length;
    gaps = [];
    if (average <= LIMIT[tier]) return false;
    quietUntil = now + 1200;
    return true;
  };
}

/* ───────── browser state ───────── */

const KEY = 'kz972-quality';
let tier: Tier | undefined;

const isTier = (v: unknown): v is Tier => typeof v === 'string' && v in SETTINGS;

/** `?quality=low` (high, medium, low, static) pins a tier, for testing or for a visitor who wants it. */
export function pinnedTier(): Tier | undefined {
  const q = new URLSearchParams(location.search).get('quality');
  return isTier(q) ? q : undefined;
}

export function currentTier(): Tier {
  if (tier) return tier;
  let remembered: string | null = null;
  try {
    remembered = sessionStorage.getItem(KEY);
  } catch {}
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  setTier(
    pinnedTier() ??
      (isTier(remembered)
        ? remembered
        : pickTier({
            memory: nav.deviceMemory,
            cores: nav.hardwareConcurrency,
            saveData: nav.connection?.saveData,
            desktop: matchMedia('(min-width: 900px) and (pointer: fine)').matches,
          })),
  );
  return tier!;
}

export function setTier(next: Tier) {
  tier = next;
  document.documentElement.dataset.quality = next;
  if (!pinnedTier())
    try {
      sessionStorage.setItem(KEY, next);
    } catch {}
  dispatchEvent(new CustomEvent('inferra:quality', { detail: next }));
}
