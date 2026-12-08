'use client';
import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { stationAt, type Stop } from '@/lib/journey';
import { drive } from '@/world/drive';
import { currentTier, isLite, type Tier } from '@/lib/quality';

/**
 * Page behaviour for otherwise static markup:
 *  - [data-split]  headlines rise word by word
 *  - [data-reveal] blocks lift in
 *  - [data-draw]   lines grow with scroll
 *  - [data-drift]  parallax, strength in percent
 */
function useScrollMotion() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger, SplitText);
    // Project graphics only animate while they are on screen.
    const watcher = new IntersectionObserver((entries) =>
      entries.forEach((e) => e.target.toggleAttribute('data-off', !e.isIntersecting)),
    );
    document.querySelectorAll('.visual').forEach((el) => watcher.observe(el));
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      if (isLite(currentTier())) return;
      document.querySelectorAll<HTMLElement>('[data-split]').forEach((el) => {
        SplitText.create(el, {
          type: 'words',
          mask: 'words',
          // aria-label is only valid on headings; elsewhere the words stay readable as they are.
          aria: /^H[1-6]$/.test(el.tagName) ? 'auto' : 'none',
          autoSplit: true,
          onSplit: (split) =>
            gsap.from(split.words, {
              yPercent: 115,
              duration: 1.1,
              ease: 'power4.out',
              stagger: 0.055,
              scrollTrigger: { trigger: el, start: 'top 88%', once: true },
            }),
        });
      });
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
        gsap.from(el, {
          // opacity, not visibility: links that haven't appeared yet must stay reachable by keyboard
          opacity: 0,
          y: 36,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        });
      });
      gsap.utils.toArray<HTMLElement>('[data-draw]').forEach((el) => {
        gsap.fromTo(
          el,
          { scaleY: 0 },
          { scaleY: 1, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top 70%', end: 'bottom 65%', scrub: true } },
        );
      });
      gsap.utils.toArray<HTMLElement>('[data-drift]').forEach((el) => {
        const d = Number(el.dataset.drift);
        gsap.fromTo(
          el,
          { yPercent: d },
          { yPercent: -d, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } },
        );
      });
    });
    // Stepping down mid-visit: undo the animations, which leaves everything visible.
    const onQuality = (e: Event) => isLite((e as CustomEvent<Tier>).detail) && media.revert();
    addEventListener('inferra:quality', onQuality);
    return () => {
      removeEventListener('inferra:quality', onQuality);
      watcher.disconnect();
      media.revert();
    };
  }, []);
}

/** Home: translate scroll position into the train's position on the line. */
export function Journey() {
  useScrollMotion();
  useEffect(() => {
    drive.parked = false;
    let stops: Stop[] = [];
    const update = () => (drive.u = stationAt(scrollY, stops));
    const measure = () => {
      const sections = [...document.querySelectorAll<HTMLElement>('[data-stop]')];
      const max = document.documentElement.scrollHeight - innerHeight;
      stops = sections.map((el, i) => {
        const top = el.getBoundingClientRect().top + scrollY;
        const start = i === 0 ? 0 : top - innerHeight * 0.3;
        const end =
          i === sections.length - 1 ? max : i === 0 ? el.offsetHeight - innerHeight : top + el.offsetHeight - innerHeight * 0.8;
        return { start, end: Math.max(start, end) };
      });
      update();
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    addEventListener('scroll', update, { passive: true });
    return () => {
      observer.disconnect();
      removeEventListener('scroll', update);
    };
  }, []);
  return null;
}

/** Other pages: hold the city still at one station as a backdrop. */
export function Park({ station, accent }: { station: number; accent?: string }) {
  useScrollMotion();
  useEffect(() => {
    drive.u = station;
    drive.parked = true;
    const root = document.documentElement;
    if (accent) root.style.setProperty('--accent', accent);
    return () => {
      drive.parked = false;
    };
  }, [station, accent]);
  return null;
}
