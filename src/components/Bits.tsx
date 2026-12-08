'use client';
import { useState } from 'react';
import { inspiration, music, stations } from '@/content';
import { rideTo } from '@/lib/scroll';

/** Platform sign that opens every section. */
export function Plate({ index, note }: { index: number; note?: string }) {
  const s = stations[index];
  return (
    <p className="plate" style={{ '--c': s.accent } as React.CSSProperties} data-reveal>
      <em>{String(index + 1).padStart(2, '0')}</em>
      <span>{note ?? s.section}</span>
      <small>{s.name}</small>
    </p>
  );
}

export function CopyButton({ value }: { value: string }) {
  const [state, setState] = useState('Copy address');
  return (
    <button
      type="button"
      className="ticket ticket--ghost"
      onClick={() =>
        navigator.clipboard
          .writeText(value)
          .then(() => setState('Copied ✓'))
          .catch(() => setState(value))
          .finally(() => setTimeout(() => setState('Copy address'), 2400))
      }
    >
      <span aria-live="polite">{state}</span>
    </button>
  );
}

export function Credit() {
  return (
    <p className="credit">
      Design inspired by{' '}
      <a href={inspiration.href} target="_blank" rel="noreferrer">
        {inspiration.artist} · {inspiration.studio} ↗
      </a>
      <br />
      Music:{' '}
      <a href={music.href} target="_blank" rel="noreferrer">
        {music.title} ↗
      </a>
      , composed by John Paesano; video by Evan Filarca on YouTube. Rights belong to their owners.
    </p>
  );
}

/** Cursor label that follows the pointer across a preview. */
export function Peek({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <div
      className="peek"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty('--x', `${e.clientX - r.left}px`);
        e.currentTarget.style.setProperty('--y', `${e.clientY - r.top}px`);
      }}
    >
      {children}
      <span aria-hidden>{label}</span>
    </div>
  );
}

export function RideButton({ to, children, className = 'ticket' }: { to: string; children: React.ReactNode; className?: string }) {
  return (
    <button type="button" className={className} onClick={() => rideTo(to)}>
      {children}
    </button>
  );
}
