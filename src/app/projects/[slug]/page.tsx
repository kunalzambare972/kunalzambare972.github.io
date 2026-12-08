import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { projects } from '@/content';
import { Park } from '@/components/Motion';
import { Credit } from '@/components/Bits';
import { RideLink } from '@/components/Shell';
import { Visual } from '@/components/Visuals';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  return p ? { title: p.title, description: p.summary } : {};
}

export default async function CaseFile({ params }: Props) {
  const { slug } = await params;
  const index = projects.findIndex((x) => x.slug === slug);
  if (index < 0) notFound();
  const p = projects[index];
  const next = projects[(index + 1) % projects.length];
  const number = String(index + 1).padStart(2, '0');

  return (
    <article style={{ '--accent': p.accent } as React.CSSProperties}>
      <Park key={p.slug} station={2} accent={p.accent} />
      <header className="pagehead pagehead--case">
        <p className="plate" style={{ '--c': p.accent } as React.CSSProperties} data-reveal>
          <em>{number}</em>
          <span>Case file</span>
          <small>Stack Foundry</small>
        </p>
        <h1 className="display display--xl" data-split>
          {p.title}
        </h1>
        <p className="lede" data-reveal>
          {p.summary}
        </p>
        <dl className="manifest" data-reveal>
          <div>
            <dt>Context</dt>
            <dd>{p.kind}</dd>
          </div>
          <div>
            <dt>Core tools</dt>
            <dd>{p.stack.slice(0, 3).join(' · ')}</dd>
          </div>
          <div>
            <dt>Headline result</dt>
            <dd>
              {p.metrics[0].value} {p.metrics[0].label}
            </dd>
          </div>
        </dl>
      </header>

      <div className="sheet" data-opaque>
        <section className="sheet__hero">
          <Visual kind={p.visual} />
        </section>

        <section className="case" aria-labelledby="problem">
          <h2 id="problem" className="label">
            The problem
          </h2>
          <p className="case__statement" data-split>
            {p.problem}
          </p>
        </section>

        <section className="case" aria-labelledby="contribution">
          <h2 id="contribution" className="label">
            My contribution
          </h2>
          <ol className="steps">
            {p.contribution.map((c) => (
              <li key={c} data-reveal>
                {c}
              </li>
            ))}
          </ol>
        </section>

        <section className="case" aria-labelledby="pipeline">
          <h2 id="pipeline" className="label">
            The line, stop by stop
          </h2>
          <ol className="pipeline">
            {p.pipeline.map((s) => (
              <li key={s.step} data-reveal>
                <strong>{s.step}</strong>
                <span>{s.detail}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="case" aria-labelledby="results">
          <h2 id="results" className="label">
            Technical achievements
          </h2>
          <ul className="metrics metrics--xl">
            {p.metrics.map((m) => (
              <li key={m.label} data-reveal>
                <b>{m.value}</b>
                <span>{m.label}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="case" aria-labelledby="tools">
          <h2 id="tools" className="label">
            Technologies
          </h2>
          <ul className="expertise expertise--wide">
            {p.stack.map((t) => (
              <li key={t} data-reveal>
                {t}
              </li>
            ))}
          </ul>
        </section>

        <section className="case" aria-labelledby="media">
          <h2 id="media" className="label">
            From the workshop
          </h2>
          {p.media.length ? (
            <div className="gallery">
              {p.media.map((m) => (
                <figure key={m.src} data-reveal>
                  {m.type === 'video' ? (
                    <video src={m.src} controls muted playsInline preload="metadata" aria-label={m.caption} />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={m.src} alt={m.caption} loading="lazy" />
                  )}
                  <figcaption>{m.caption}</figcaption>
                </figure>
              ))}
            </div>
          ) : (
            <p className="lede">
              No public photographs or screenshots of this project are published here. The graphic at the top is an illustration of how it
              works.
            </p>
          )}
        </section>

        {p.links.length > 0 && (
          <section className="case" aria-labelledby="links">
            <h2 id="links" className="label">
              Links
            </h2>
            <ul className="casenav">
              {p.links.map((l) => (
                <li key={l.href}>
                  <a href={l.href} target="_blank" rel="noreferrer" className="textlink">
                    {l.label} ↗
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        <RideLink href={`/projects/${next.slug}/`} label={next.short} className="nextcase" style={{ '--accent': next.accent } as React.CSSProperties}>
          <small>Next case file</small>
          <strong>{next.title}</strong>
          <b aria-hidden>→</b>
        </RideLink>
        <p className="sheet__end">
          <RideLink href="/projects/" label="Case files" className="textlink">
            All case files
          </RideLink>
          <RideLink href="/#projects" label="Projects" className="textlink">
            Back to the ride
          </RideLink>
        </p>
        <Credit />
      </div>
    </article>
  );
}
