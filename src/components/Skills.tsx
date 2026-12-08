'use client';
import { useState } from 'react';
import { experience, projects, skills } from '@/content';

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9+]/g, '');
const matches = (stack: string[], skill: string) => stack.some((s) => norm(s) === norm(skill) || norm(s).startsWith(norm(skill) + 'nano'));

/** Where a technology shows up in the work above, derived from the same content. */
function usedIn(skill: string) {
  return [
    ...projects.filter((p) => matches(p.stack, skill)).map((p) => p.title),
    ...experience.filter((e) => matches(e.stack, skill)).map((e) => e.role),
  ];
}

/** Each category is a line on the map; each technology is a stop on it. */
export function SkillLines() {
  const [picked, setPicked] = useState<string | null>(null);
  const uses = picked ? usedIn(picked) : [];
  return (
    <div className="lines" data-picked={picked !== null}>
      {skills.map((group, i) => (
        <section key={group.line} className="lines__row" style={{ '--c': group.accent } as React.CSSProperties} data-reveal>
          <h3>
            <em>L{i + 1}</em>
            {group.line}
          </h3>
          <ul>
            {group.items.map((item) => (
              <li key={item}>
                <button
                  type="button"
                  data-same={picked === item}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && setPicked(item)}
                  onFocus={() => setPicked(item)}
                  onClick={() => setPicked(item)}
                >
                  {item}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <p className="lines__readout" aria-live="polite">
        {picked ? (
          <>
            <b>{picked}</b>
            {uses.length ? ` — used in ${uses.join(' · ')}` : ' — part of the toolkit'}
          </>
        ) : (
          'Pick a stop to see where it was used.'
        )}
      </p>
    </div>
  );
}
