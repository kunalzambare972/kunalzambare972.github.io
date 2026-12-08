'use client';
import { useEffect, useState } from 'react';
import { currentTier, isLite } from '@/lib/quality';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

/** Split-flap text: each cell cycles, then settles left to right. */
export function Flap({ text, delay = 0 }: { text: string; delay?: number }) {
  const [shown, setShown] = useState(text);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || isLite(currentTier())) return setShown(text);
    let tick = -Math.round(delay / 45);
    const id = setInterval(() => {
      tick++;
      if (tick < 0) return;
      const settled = Math.floor(tick / 1.4);
      setShown(
        [...text].map((c, i) => (i < settled || c === ' ' ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join(''),
      );
      if (settled >= text.length) clearInterval(id);
    }, 45);
    return () => clearInterval(id);
  }, [text, delay]);
  return (
    <span className="flap">
      <span className="sr-only">{text}</span>
      {[...shown].map((c, i) => (
        <i key={i} aria-hidden>
          {c}
        </i>
      ))}
    </span>
  );
}

export function Clock() {
  const [now, setNow] = useState('--:--:--');
  useEffect(() => {
    const tick = () => setNow(new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata' }));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return <time>{now} IST</time>;
}
