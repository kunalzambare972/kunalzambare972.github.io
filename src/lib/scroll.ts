import type Lenis from 'lenis';

export const scroller: { lenis: Lenis | null } = { lenis: null };

/** Glide to a station section (or any element id). */
export function rideTo(id: string, immediate = false) {
  const el = id === 'origin' ? document.body : document.getElementById(id);
  if (!el) return;
  const top = id === 'origin' ? 0 : el.getBoundingClientRect().top + scrollY;
  if (scroller.lenis) scroller.lenis.scrollTo(top, { immediate, duration: 1.8, force: true });
  else scrollTo({ top, behavior: immediate ? 'instant' : 'auto' });
}
