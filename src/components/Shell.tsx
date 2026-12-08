'use client';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { person, projects, stations } from '@/content';
import { TARGETS } from '@/world/targets';
import { drive } from '@/world/drive';
import { rideTo, scroller } from '@/lib/scroll';
import { MusicPlayer } from './Music';
import { currentTier, isLite, type Tier } from '@/lib/quality';

type Ride = (href: string, label: string) => void;
const RideContext = createContext<Ride>(() => {});

/** An internal link that closes the train doors, changes page, and opens them again. */
export function RideLink({ href, label, onClick, ...rest }: ComponentProps<typeof Link> & { href: string; label: string }) {
  const ride = useContext(RideContext);
  return (
    <Link
      {...rest}
      href={href}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        ride(href, label);
      }}
    />
  );
}

export function Monogram() {
  // K and Z drawn as two rails.
  return (
    <svg viewBox="0 0 44 28" width="40" height="26" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M2 1v26M7 1v26M7 15 19 1M7 10l13 17M14 12l11 15" />
      <path d="M24 1h18L25 27h18M24 6h10M33 22h10" stroke="var(--color-ember)" />
    </svg>
  );
}

const DOOR_MS = 620;
type DoorState = 'boot' | 'open' | 'closed';

export function Shell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const path = usePathname().replace(/(.)\/$/, '$1');
  const home = path === '/';
  const canvas = useRef<HTMLCanvasElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const map = useRef<HTMLDialogElement>(null);
  const pending = useRef<string | null>(null);
  const [doors, setDoors] = useState<DoorState>('boot');
  const [label, setLabel] = useState('Opening');
  const [load, setLoad] = useState(0);
  const [station, setStation] = useState(0);
  const [sound, setSoundState] = useState(false);
  const [noWebgl, setNoWebgl] = useState(false);

  /* 3D city: one canvas for the whole site, loaded once the page itself is up and responsive. */
  useEffect(() => {
    let dispose: (() => void) | undefined;
    let gone = false;
    const load = () =>
      import('@/world/scene').then(({ createWorld }) => {
        if (gone) return;
        try {
          dispose = createWorld(canvas.current!, overlay.current!);
        } catch (error) {
          console.warn('WebGL unavailable, showing the static backdrop.', error);
          setNoWebgl(true);
        }
      });
    // Safari has no requestIdleCallback.
    const hasIdle = typeof window.requestIdleCallback === 'function';
    const id: number = hasIdle ? window.requestIdleCallback(load, { timeout: 1200 }) : Number(setTimeout(load, 200));
    return () => {
      gone = true;
      if (hasIdle) window.cancelIdleCallback(id);
      else clearTimeout(id);
      dispose?.();
    };
  }, []);

  /* Smooth scrolling, shared clock with GSAP. */
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    // Slow machines keep the browser's own scrolling, which stays responsive under load.
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || isLite(currentTier())) return;
    const lenis = new Lenis({ lerp: 0.09 });
    scroller.lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const raf = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    const stop = () => {
      if (scroller.lenis !== lenis) return;
      gsap.ticker.remove(raf);
      lenis.destroy();
      scroller.lenis = null;
    };
    const onQuality = (e: Event) => isLite((e as CustomEvent<Tier>).detail) && stop();
    addEventListener('inferra:quality', onQuality);
    return () => {
      removeEventListener('inferra:quality', onQuality);
      stop();
    };
  }, []);

  /* Boarding sequence, once per browser session. */
  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem('kz972') === '1';
    } catch {}
    const skipped = document.documentElement.classList.contains('no-intro');
    if (seen || skipped || isLite(currentTier()) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDoors('open');
      return;
    }
    const start = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / 2200);
      setLoad(Math.round((1 - Math.pow(1 - t, 2.4)) * 100));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    const done = setTimeout(() => {
      setDoors('open');
      try {
        sessionStorage.setItem('kz972', '1');
      } catch {}
    }, 2650);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(done);
    };
  }, []);

  /**
   * Close the map and give scrolling back right away. The dialog's own close event arrives a moment
   * later and would restart Lenis, which cancels any scroll that began in between.
   */
  const closeMap = useCallback(() => {
    map.current?.close();
    scroller.lenis?.start();
  }, []);

  const ride = useCallback<Ride>(
    (href, next) => {
      closeMap();
      const [target, hash] = href.split('#');
      if ((target.replace(/(.)\/$/, '$1') || '/') === path) {
        rideTo(hash || 'origin');
        return;
      }
      setLabel(next);
      setLoad(100);
      setDoors('closed');
      pending.current = href;
      setTimeout(() => router.push(href, { scroll: false }), DOOR_MS);
    },
    [path, router, closeMap],
  );

  /* New page is in: jump to the right spot, then open the doors. */
  useEffect(() => {
    const href = pending.current;
    const hash = (href ?? location.hash).split('#')[1];
    pending.current = null;
    const id = setTimeout(() => {
      scroller.lenis?.resize();
      ScrollTrigger.refresh();
      if (hash) rideTo(hash, true);
      else if (href) {
        if (scroller.lenis) scroller.lenis.scrollTo(0, { immediate: true, force: true });
        else scrollTo(0, 0);
      }
      if (href) {
        drive.shown = drive.u; // arrive already parked, no fly-through behind the doors
        setDoors('open');
      }
    }, 160);
    return () => clearTimeout(id);
  }, [path]);

  /* Which station is the train nearest? */
  useEffect(() => {
    const onFrame = (e: Event) => {
      const { u } = (e as CustomEvent<{ u: number }>).detail;
      setStation(Math.round(u));
      // Set on the two progress lines only: a variable on <html> would restyle the whole page every frame.
      const progress = (u / (stations.length - 1)).toFixed(3);
      document.querySelectorAll<HTMLElement>('[data-ride]').forEach((el) => {
        if (el.dataset.ride === progress) return;
        el.dataset.ride = progress;
        el.style.setProperty('--ride', progress);
      });
    };
    addEventListener('inferra:frame', onFrame);
    return () => removeEventListener('inferra:frame', onFrame);
  }, []);

  useEffect(() => {
    if (home) document.documentElement.style.setProperty('--accent', stations[station].accent);
    else document.documentElement.style.removeProperty('--accent');
  }, [station, home]);

  const toggleMap = (open: boolean) => {
    if (open) {
      map.current?.showModal();
      scroller.lenis?.stop();
    } else closeMap();
  };

  const next = stations[Math.min(station + 1, stations.length - 1)];
  const goStation = (id: string, name: string) => ride(id === 'origin' ? '/' : `/#${id}`, name);

  return (
    <RideContext.Provider value={ride}>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <canvas ref={canvas} className={noWebgl ? 'world world--off' : 'world'} aria-hidden />
      <div ref={overlay} className="detections" data-on={home}>
        {TARGETS.map((t, i) => {
          const body = (
            <span>
              {t.label}
              <b>{(0.98 - (i % 5) * 0.012).toFixed(2)}</b>
              {t.href && <b>open ↗</b>}
            </span>
          );
          return t.href ? (
            <RideLink key={t.key} href={t.href} label={t.label} data-target={t.key} className="detection detection--link" tabIndex={-1}>
              {body}
            </RideLink>
          ) : (
            <div key={t.key} data-target={t.key} className="detection" aria-hidden>
              {body}
            </div>
          );
        })}
      </div>
      <div className="vignette" aria-hidden />

      <header className="topbar">
        <RideLink href="/" label="Opening" className="brand" aria-label={`${person.name}, home`}>
          <Monogram />
          <span>
            {person.name}
            <small>Line KZ 972 · Inferra</small>
          </span>
        </RideLink>
        <nav aria-label="Primary">
          <RideLink href="/projects/" label="Case files" className="navlink">
            Work
          </RideLink>
          <RideLink href="/#about" label="About" className="navlink">
            About
          </RideLink>
          <button type="button" className="navbtn" onClick={() => toggleMap(true)} aria-haspopup="dialog" aria-label="Network map">
            <i className="mapglyph" aria-hidden />
            <span>Network map</span>
          </button>
          <button
            type="button"
            className="navbtn navbtn--sound"
            aria-pressed={sound}
            aria-label={sound ? 'Stop music' : 'Play music'}
            title={sound ? 'Stop music' : 'Play music'}
            onClick={() => setSoundState(!sound)}
          >
            <i className="bars" data-on={sound} aria-hidden>
              <u />
              <u />
              <u />
            </i>
            <span aria-hidden>{sound ? 'Stop' : 'Music'}</span>
          </button>
          <RideLink href="/#contact" label="Contact" className="navbtn navbtn--solid">
            Contact
          </RideLink>
        </nav>
      </header>

      {home && (
        <>
          <nav className="rail" aria-label="Stations">
            <ol data-ride>
              {stations.map((s, i) => (
                <li key={s.id} style={{ '--c': s.accent } as React.CSSProperties}>
                  <button
                    type="button"
                    onClick={() => goStation(s.id, s.section)}
                    aria-current={i === station ? 'step' : undefined}
                    data-passed={i <= station}
                  >
                    <span>
                      <b>{s.section}</b>
                      {s.name}
                    </span>
                    <em>{String(i + 1).padStart(2, '0')}</em>
                  </button>
                </li>
              ))}
            </ol>
          </nav>
          <div className="console">
            <div>
              <small>{station === stations.length - 1 ? 'End of line' : 'Next stop'}</small>
              <strong>
                {station === stations.length - 1 ? stations[station].section : next.section}
                <span>{station === stations.length - 1 ? stations[station].name : next.name}</span>
              </strong>
            </div>
            <div className="console__telemetry" aria-hidden>
              <span>
                <b data-hud="km">00.00</b> km
              </span>
              <span>
                <b data-hud="speed">000</b> km/h
              </span>
            </div>
            {station === stations.length - 1 ? (
              <button type="button" onClick={() => rideTo('origin')}>
                Ride back ↑
              </button>
            ) : (
              <button type="button" onClick={() => rideTo('contact')}>
                Skip to end ⇥
              </button>
            )}
            <i className="console__progress" data-ride aria-hidden />
          </div>
        </>
      )}

      <dialog ref={map} className="netmap" aria-label="Network map" onClose={() => scroller.lenis?.start()} data-lenis-prevent>
        <div className="netmap__head">
          <p>Network map · Line KZ 972</p>
          <button type="button" className="navbtn" onClick={() => toggleMap(false)}>
            Close ✕
          </button>
        </div>
        <ol className="netmap__line">
          {stations.map((s, i) => (
            <li key={s.id} style={{ '--c': s.accent } as React.CSSProperties}>
              <button type="button" onClick={() => (toggleMap(false), goStation(s.id, s.section))} aria-current={home && i === station ? 'step' : undefined}>
                <em>{String(i + 1).padStart(2, '0')}</em>
                <strong>{s.section}</strong>
                <span>{s.name}</span>
              </button>
              {s.id === 'projects' && (
                <ul aria-label="Case files">
                  {projects.map((p) => (
                    <li key={p.slug} style={{ '--c': p.accent } as React.CSSProperties}>
                      <RideLink href={`/projects/${p.slug}/`} label={p.short}>
                        {p.title}
                      </RideLink>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
        <p className="netmap__foot">
          <a href={`mailto:${person.email}`}>Email</a>
          <a href={person.linkedin} target="_blank" rel="noreferrer">
            LinkedIn ↗
          </a>
          <a href={person.github} target="_blank" rel="noreferrer">
            GitHub ↗
          </a>
        </p>
      </dialog>

      <main id="main">{children}</main>

      <MusicPlayer on={sound} onStop={() => setSoundState(false)} />

      <div
        className="doors"
        data-state={doors}
        onClick={() => doors === 'boot' && setDoors('open')}
        aria-hidden={doors === 'open'}
        role="status"
      >
        <i />
        <i />
        <div className="doors__sign">
          <p>
            <span>Line KZ 972</span>
            <span>{String(load).padStart(3, '0')}</span>
          </p>
          <strong>{doors === 'closed' ? label : load < 100 ? 'Boarding' : 'Departing'}</strong>
          <div className="doors__track">
            <i style={{ transform: `scaleX(${load / 100})` }} />
          </div>
          <ol>
            {stations.map((s, i) => (
              <li key={s.id} data-lit={load >= (i / (stations.length - 1)) * 100} style={{ '--c': s.accent } as React.CSSProperties} />
            ))}
          </ol>
          <p>
            <span>
              {doors === 'closed'
                ? `Next stop${stations.find((s) => s.section === label) ? ` · ${stations.find((s) => s.section === label)!.name}` : ''}`
                : `${person.name} · Portfolio`}
            </span>
            <span>{doors === 'boot' ? 'Click to skip' : 'Mind the doors'}</span>
          </p>
        </div>
      </div>
      <noscript>
        <style>{`.doors{display:none}`}</style>
      </noscript>
    </RideContext.Provider>
  );
}
