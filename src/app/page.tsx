import { about, education, experience, leadership, person, projects, stations } from '@/content';
import { Journey } from '@/components/Motion';
import { Clock, Flap } from '@/components/Flap';
import { CopyButton, Credit, Peek, Plate, RideButton } from '@/components/Bits';
import { SkillLines } from '@/components/Skills';
import { RideLink } from '@/components/Shell';
import { Visual } from '@/components/Visuals';

const accent = (c: string) => ({ '--accent': c }) as React.CSSProperties;

/** Empty track between two stations: the city gets the whole screen. */
function Transit({ to }: { to: number }) {
  return (
    <div className="transit" style={accent(stations[to].accent)} aria-hidden>
      <p data-drift="40">
        Next stop · {stations[to].name} <strong>{stations[to].section}</strong>
      </p>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <Journey />

      {/* 01 */}
      <section data-stop className="stop hero" style={accent(stations[0].accent)} aria-labelledby="name">
        <div className="hero__stage">
          <p className="flipline">
            <span>Now boarding</span>
            <Flap text="KZ 972" delay={2700} />
            <Flap text="ALL STATIONS" delay={2900} />
            <Clock />
          </p>
          <div className="hero__copy">
            <h1 id="name" aria-label={person.name}>
              <span data-split>{person.first}</span>
              <em data-split>{person.last}</em>
            </h1>
            <div className="hero__meta">
              <p className="kicker">{person.designation}</p>
              <p className="lede">{person.intro}</p>
              <div className="idstrip">
                <figure>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/media/portrait.jpg" alt={`Portrait of ${person.name}`} width={640} height={640} loading="lazy" decoding="async" />
                  <figcaption>person · 0.99</figcaption>
                </figure>
                <dl>
                  <div>
                    <dt>Based in</dt>
                    <dd>{person.location}</dd>
                  </div>
                  <div>
                    <dt>Currently</dt>
                    <dd>
                      {person.role} at {person.org}
                    </dd>
                  </div>
                </dl>
                <p className="actions">
                  <RideButton to="about">
                    <span>
                      Board the train<small>Scroll to ride</small>
                    </span>
                    <b>↓</b>
                  </RideButton>
                  <RideButton to="projects" className="ticket ticket--ghost">
                    <span>Go to the work</span>
                  </RideButton>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Transit to={1} />

      {/* 02 */}
      <section data-stop id="about" className="stop stop--right" style={accent(stations[1].accent)} aria-labelledby="about-title">
        <div className="panel">
          <Plate index={1} />
          <h2 id="about-title" className="display" data-split>
            {about.statement[0]} <em>{about.statement[1]}</em> {about.statement[2]}
          </h2>
          {about.paragraphs.map((p) => (
            <p key={p} className="lede" data-reveal>
              {p}
            </p>
          ))}
          <h3 className="label">Areas of expertise</h3>
          <ul className="expertise">
            {about.expertise.map((x) => (
              <li key={x} data-reveal>
                {x}
              </li>
            ))}
          </ul>
          <h3 className="label">Leadership &amp; creative work</h3>
          <p className="lede" data-reveal>
            {about.background}
          </p>
          <blockquote data-split>{about.pullQuote}</blockquote>
        </div>
      </section>

      <Transit to={2} />

      {/* 03 */}
      <section data-stop id="projects" className="stop stop--wide" style={accent(stations[2].accent)} aria-labelledby="projects-title">
        <header className="opener">
          <Plate index={2} note="Selected projects" />
          <h2 id="projects-title" className="display display--xl" data-split>
            Machine learning that <em>ships.</em>
          </h2>
          <p className="lede" data-reveal>
            Seven projects across reinforcement learning, computer vision, edge AI and document AI, from research at IIT Bombay to self-built tools. Each
            tower at this stop is one of them.
          </p>
        </header>

        {projects.map((p, i) => (
          <article key={p.slug} className={`show show--${p.visual}`} style={accent(p.accent)} data-opaque>
            <p className="show__index" data-reveal>
              <span>Platform 3.{i + 1}</span>
              <span>{p.kind}</span>
            </p>
            <h3 data-split>{p.title}</h3>
            <Peek label="Open case file ↗">
              <Visual kind={p.visual} />
              {p.visual !== 'follow' && (
                <RideLink href={`/projects/${p.slug}/`} label={p.short} className="peek__link" aria-label={`Open case file: ${p.title}`} />
              )}
            </Peek>
            <div className="show__body">
              <p className="show__summary" data-reveal>
                {p.summary}
              </p>
              <dl data-reveal>
                <dt>The problem</dt>
                <dd>{p.problem}</dd>
                <dt>My contribution</dt>
                <dd>
                  <ul>
                    {p.contribution.slice(0, 2).map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </dd>
              </dl>
              <ul className="metrics" data-reveal>
                {p.metrics.map((m) => (
                  <li key={m.label}>
                    <b>{m.value}</b>
                    <span>{m.label}</span>
                  </li>
                ))}
              </ul>
              <ul className="tags" aria-label="Technologies" data-reveal>
                {p.stack.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              <p className="actions" data-reveal>
                <RideLink href={`/projects/${p.slug}/`} label={p.short} className="ticket">
                  <span>
                    Open case file<small>{p.short}</small>
                  </span>
                  <b>→</b>
                </RideLink>
                {p.links.map((l) => (
                  <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="textlink">
                    {l.label} ↗
                  </a>
                ))}
              </p>
            </div>
          </article>
        ))}
      </section>

      <Transit to={3} />

      {/* 04 */}
      <section data-stop id="experience" className="stop stop--right stop--broad" style={accent(stations[3].accent)} aria-labelledby="experience-title">
        <div className="panel">
          <Plate index={3} />
          <h2 id="experience-title" className="display" data-split>
            Four halts on <em>one campus.</em>
          </h2>
          <ol className="halts">
            <i className="halts__line" data-draw aria-hidden />
            {experience.map((job, i) => (
              <li key={job.period} data-now={i === 0}>
                <p className="halts__period" data-reveal>
                  {job.period}
                </p>
                <h3 data-split>{job.role}</h3>
                <p className="halts__org" data-reveal>
                  {job.company} · {job.place}
                  {job.guide && (
                    <>
                      <br />
                      Guided by {job.guide}
                    </>
                  )}
                </p>
                <p className="halts__headline" data-reveal>
                  {job.headline}
                </p>
                <ul data-reveal>
                  {job.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
                <ul className="tags" aria-label="Technologies" data-reveal>
                  {job.stack.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
          <div className="branch" data-reveal>
            <h3 className="label">Branch line · Leadership</h3>
            <p className="branch__org">{leadership.org}</p>
            <ol>
              {leadership.roles.map((r) => (
                <li key={r.role}>
                  <strong>{r.role}</strong>
                  <span>{r.period}</span>
                </li>
              ))}
            </ol>
            <p className="lede">{leadership.summary}</p>
          </div>
        </div>
      </section>

      <Transit to={4} />

      {/* 05 */}
      <section data-stop id="skills" className="stop stop--wide" style={accent(stations[4].accent)} aria-labelledby="skills-title">
        <div className="panel panel--wide">
          <Plate index={4} note="Technical skills" />
          <h2 id="skills-title" className="display display--xl" data-split>
            Every line <em>connects.</em>
          </h2>
          <SkillLines />
        </div>
      </section>

      <Transit to={5} />

      {/* 06 */}
      <section data-stop id="education" className="stop stop--right" style={accent(stations[5].accent)} aria-labelledby="education-title">
        <div className="panel">
          <Plate index={5} />
          <h2 id="education-title" className="display" data-split>
            Electronics &amp; <em>Computer Science.</em>
          </h2>
          <article className="pass" data-reveal>
            <div>
              <small>Degree</small>
              <strong>{education.degree}</strong>
              <p>{education.field}</p>
              <small>Institution</small>
              <p>{education.school}</p>
              <small>Years</small>
              <p>{education.period}</p>
            </div>
            <div className="pass__stub">
              <small>CGPA</small>
              <b>{education.score}</b>
              <span>of {education.scale}</span>
            </div>
          </article>
          <p className="lede" data-reveal>
            Four years across circuits and code, which is why a project here often includes both a model and the board it runs beside.
          </p>
        </div>
      </section>

      <Transit to={6} />

      {/* 07 */}
      <section data-stop id="contact" className="stop terminus" style={accent(stations[6].accent)} aria-labelledby="contact-title">
        <div className="panel">
          <Plate index={6} />
          <h2 id="contact-title" className="display display--xl" data-split>
            Where does the line go <em>next?</em>
          </h2>
          <p className="lede" data-reveal>
            If you are building something that has to see and act in the real world, in industry, research or software, I would like to hear about it.
          </p>
          <p className="actions" data-reveal>
            <a className="ticket" href={`mailto:${person.email}`}>
              <span>
                Write to me<small>{person.email}</small>
              </span>
              <b>↗</b>
            </a>
            <CopyButton value={person.email} />
          </p>
          <table className="departures" data-reveal>
            <caption>Connections from this station</caption>
            <thead>
              <tr>
                <th scope="col">Platform</th>
                <th scope="col">Service</th>
                <th scope="col">Destination</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['Email', person.email, `mailto:${person.email}`],
                ['LinkedIn', 'in/kunalzambare972', person.linkedin],
                ['GitHub', 'kunalzambare972', person.github],
              ].map(([service, destination, href], i) => (
                <tr key={service}>
                  <td>{i + 1}</td>
                  <td>{service}</td>
                  <td>
                    <a href={href} {...(href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}>
                      {destination} ↗
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <footer className="foot">
            <RideButton to="origin" className="textlink">
              Back to the opening ↑
            </RideButton>
            <span>
              © {new Date().getFullYear()} {person.name}
            </span>
            <span>Inferra is a fictional city.</span>
          </footer>
          <Credit />
        </div>
      </section>
    </>
  );
}
