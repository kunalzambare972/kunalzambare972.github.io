'use client';
import { useState } from 'react';
import { projects } from '@/content';
import { RideLink } from './Shell';
import { Visual } from './Visuals';

/** Case files as a timetable: pick a row, its preview takes the window. */
export function CaseIndex() {
  const [active, setActive] = useState(0);
  return (
    <div className="index">
      <ol>
        {projects.map((p, i) => (
          <li key={p.slug} style={{ '--accent': p.accent } as React.CSSProperties} data-active={i === active} data-reveal>
            <RideLink href={`/projects/${p.slug}/`} label={p.short} onPointerEnter={() => setActive(i)} onFocus={() => setActive(i)}>
              <em>{String(i + 1).padStart(2, '0')}</em>
              <span>
                <strong>{p.title}</strong>
                <small>{p.kind}</small>
              </span>
              <b aria-hidden>→</b>
            </RideLink>
            <div className="index__inline">
              <p>{p.summary}</p>
              <Visual kind={p.visual} />
            </div>
          </li>
        ))}
      </ol>
      <aside style={{ '--accent': projects[active].accent } as React.CSSProperties} aria-live="polite">
        <div key={active} className="index__window">
          <Visual kind={projects[active].visual} />
          <p>{projects[active].summary}</p>
          <ul className="tags">
            {projects[active].stack.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
