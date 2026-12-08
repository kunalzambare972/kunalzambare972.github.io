'use client';
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import type { Project } from '@/content';
import { currentTier, isLite } from '@/lib/quality';

function Tag({ children }: { children: string }) {
  return <figcaption className="visual__tag">{children}</figcaption>;
}

const PILLS = [0, 1, 2, 3, 4, 5, 6, 7];

/** Conveyor with pills; detection boxes exist only inside the inspection window. */
function Inspection() {
  const belt = (boxes: boolean) => (
    <g className="belt">
      {[0, 1].map((copy) =>
        PILLS.map((i) => {
          const x = copy * 960 + i * 120 + 60;
          const bad = i === 2 || i === 6;
          const y = i % 2 ? 252 : 236;
          return (
            <g key={`${copy}-${i}`} transform={`translate(${x} ${y})`}>
              {boxes ? (
                <g className={bad ? 'det det--bad' : 'det'}>
                  <rect x="-48" y="-32" width="96" height="64" />
                  <text x="-48" y="-40">
                    {bad ? 'defect' : 'pill ok'}
                  </text>
                </g>
              ) : (
                <g transform={`rotate(${(i * 37) % 70 - 35})`}>
                  <rect x="-34" y="-17" width="68" height="34" rx="17" />
                  <path d="M0-17V17" />
                  {bad && <path className="crack" d="M10-17 16-4 8 2l9 15" />}
                </g>
              )}
            </g>
          );
        }),
      )}
    </g>
  );
  return (
    <figure className="visual visual--inspection">
      <svg viewBox="0 0 960 420" role="img" aria-label="Illustration of pills on a conveyor being boxed as good or defective by cameras">
        <defs>
          <clipPath id="zone">
            <rect x="300" y="150" width="360" height="200" />
          </clipPath>
        </defs>
        <path className="frame" d="M0 190H960M0 300H960" />
        {Array.from({ length: 33 }, (_, i) => (
          <path key={i} className="faint" d={`M${i * 30} 300l-14 24`} />
        ))}
        {[330, 480, 630].map((x, i) => (
          <g key={x} className="camera" style={{ animationDelay: `${i * 0.18}s` }}>
            <rect x={x - 26} y="40" width="52" height="34" />
            <circle cx={x} cy="82" r="9" />
            <path d={`M${x - 6} 90 ${x - 70} 150M${x + 6} 90 ${x + 70} 150`} />
            <text x={x - 26} y="30">
              CAM {i + 1}
            </text>
          </g>
        ))}
        <rect className="window" x="300" y="150" width="360" height="200" />
        <g className="goods">{belt(false)}</g>
        <g clipPath="url(#zone)">{belt(true)}</g>
        <text className="note" x="300" y="376">
          PLC TRIGGER → CAPTURE → C++ / ONNX RUNTIME → DASHBOARD
        </text>
      </svg>
      <Tag>Illustration — not a screenshot of the system</Tag>
    </figure>
  );
}

/** The real robot: footage from the project repository, with the onboard camera inset. */
function Sphere() {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = video.current!;
    // No autoplay for reduced motion or slow machines: video decoding is theirs to ask for.
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || isLite(currentTier())) {
      el.controls = true;
      return;
    }
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? el.play().catch(() => {}) : el.pause()), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <figure className="visual visual--sphere">
      <video ref={video} src="/media/spherical/forward-motion-3.mp4" muted loop playsInline preload="metadata" poster="/media/spherical/poster.jpg" aria-label="The spherical robot prototype rolling across a lab floor" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/media/spherical/picam-opencv.png" alt="Onboard fisheye camera stream with a forward arrow drawn by OpenCV" loading="lazy" width={832} height={689} />
      <Tag>Actual footage and camera output</Tag>
    </figure>
  );
}

const FIELDS = [
  ['vendor', '"Sample Traders"', 70, 46, 170, 26],
  ['invoice_no', '"INV-0000"', 340, 46, 118, 26],
  ['date', '"01-01-2000"', 340, 82, 118, 22],
  ['line_items', '[ 3 rows ]', 70, 160, 388, 118],
  ['total', '"1,234.00"', 318, 306, 140, 30],
] as const;

function Invoice() {
  return (
    <figure className="visual visual--invoice">
      <svg viewBox="0 0 880 440" role="img" aria-label="Illustration of an invoice page being read into structured fields">
        <rect className="page" x="40" y="14" width="448" height="412" />
        <path
          className="ink"
          d="M84 60h120M84 86h80M354 60h84M354 94h70M84 130h150M84 176h362M84 206h190M330 206h40M400 206h46M84 232h150M330 232h40M400 232h46M84 258h210M330 258h40M400 258h46M332 322h40M392 322h54M84 372h260M84 392h200"
        />
        <path className="faint" d="M84 192h362M84 218h362M84 244h362M316 176v94M386 176v94" />
        <rect className="scan" x="40" y="14" width="448" height="2" />
        {FIELDS.map(([key, value, x, y, w, h], i) => (
          <g key={key} className="field" style={{ animationDelay: `${i * 0.7}s` }}>
            <rect x={x} y={y} width={w} height={h} />
            <path d={`M${x + w} ${y + h / 2}C540 ${y + h / 2} 540 ${96 + i * 62} 580 ${96 + i * 62}`} />
            <text x="592" y={92 + i * 62} className="field__key">
              {key}
            </text>
            <text x="592" y={112 + i * 62}>
              {value}
            </text>
          </g>
        ))}
      </svg>
      <Tag>Illustration with sample data — not real invoices or output</Tag>
    </figure>
  );
}

/** Visual servoing you can play with: move the person, watch the command change. */
function Follow() {
  const [x, setX] = useState(0.5);
  const held = useRef(false);
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    let visible = false;
    let moved = 0;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(root.current!);
    const loop = (t: number) => {
      frame = requestAnimationFrame(loop);
      // 30 updates a second is plenty for a drifting figure (12 on slow machines).
      if (!visible || held.current || t - moved < (isLite(currentTier()) ? 80 : 33)) return;
      moved = t;
      setX(0.5 + Math.sin(t / 1500) * 0.3);
    };
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
    };
  }, []);
  const move = (e: ReactPointerEvent<SVGSVGElement>) => {
    held.current = true;
    const r = e.currentTarget.getBoundingClientRect();
    setX(Math.min(0.85, Math.max(0.15, (e.clientX - r.left) / r.width)));
  };
  const command = x < 0.4 ? '◀ Turn left' : x > 0.6 ? 'Turn right ▶' : '▲ Forward';
  const px = x * 800;
  return (
    <figure className="visual visual--follow" ref={root}>
      <svg viewBox="0 0 800 460" onPointerMove={move} onPointerDown={move} onPointerLeave={() => (held.current = false)} role="img" aria-label={`Interactive illustration of a cart following a person. Command: ${command}`}>
        <path className="faint" d="M400 140 40 460M400 140 760 460M400 140 250 460M400 140 550 460M0 300H800M0 380H800M0 240H800" />
        <path className="band" d="M320 0V460M480 0V460" />
        <g transform={`translate(${px} 0)`}>
          <circle className="body" cx="0" cy="132" r="28" />
          <path className="body" d="M-46 176h92l14 118h-26l-4-66v174h-24l-6-110-6 110h-24V228l-4 66h-26z" />
          <g className="det">
            <rect x="-82" y="88" width="164" height="330" />
            <text x="-82" y="78">
              person · back profile
            </text>
          </g>
        </g>
        <path className="aim" d={`M400 450 ${px} 253`} />
        <text className="command" x="24" y="44">
          {command}
        </text>
        <text className="note" x="24" y="68">
          offset {((x - 0.5) * 2).toFixed(2)}
        </text>
      </svg>
      <Tag>Interactive illustration — move your cursor or finger</Tag>
    </figure>
  );
}

const VISUALS = { inspection: Inspection, sphere: Sphere, invoice: Invoice, follow: Follow };

export function Visual({ kind }: { kind: Project['visual'] }) {
  const Chosen = VISUALS[kind];
  return <Chosen />;
}
