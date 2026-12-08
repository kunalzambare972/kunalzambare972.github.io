/** Scroll position → place on the line. Pure, so it can be tested without a browser. */

export type Stop = { start: number; end: number };

/** How far (in stations) the train creeps while stopped. */
export const CREEP = 0.05;

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const ease = (t: number) => t * t * (3 - 2 * t);

/**
 * Returns u in [0, stops.length - 1]. Inside stop i's scroll range the train creeps
 * around u = i; between stops it accelerates and brakes toward the next one.
 * The first and last stations do not creep past the ends of the line.
 */
export function stationAt(y: number, stops: Stop[]): number {
  const last = stops.length - 1;
  if (last < 0) return 0;
  const lo = (i: number) => (i === 0 ? 0 : i - CREEP);
  const hi = (i: number) => (i === last ? last : i + CREEP);
  for (let i = 0; i <= last; i++) {
    const { start, end } = stops[i];
    if (y < start) {
      if (i === 0) return 0;
      const from = stops[i - 1].end;
      const t = ease(clamp((y - from) / Math.max(1, start - from)));
      return hi(i - 1) + (lo(i) - hi(i - 1)) * t;
    }
    if (y <= end) {
      const t = clamp((y - start) / Math.max(1, end - start));
      return lo(i) + (hi(i) - lo(i)) * t;
    }
  }
  return last;
}

/** 1 when parked at a station, 0 once clearly on the way to another. */
export const dwell = (u: number) => ease(clamp(1 - (Math.abs(u - Math.round(u)) - CREEP) / 0.25));
