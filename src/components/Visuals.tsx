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

/** Isometric pallet: boxes drop into place one by one. */
function Cargo() {
  // [x, y, z, width, depth, height] in pallet units
  const boxes = [
    [0, 0, 0, 3, 2, 2], [3, 0, 0, 3, 2, 1.5], [0, 2, 0, 2, 2, 1.5], [2, 2, 0, 4, 2, 2],
    [3, 0, 1.5, 2, 2, 1.5], [0, 0, 2, 3, 2, 1.5], [2, 2, 2, 2, 2, 1.5], [0, 2, 1.5, 2, 2, 1.5],
  ];
  const iso = (x: number, y: number, z: number) => `${(330 + (x - y) * 40).toFixed(1)},${(170 + (x + y) * 21 - z * 34).toFixed(1)}`;
  const face = (...p: [number, number, number][]) => p.map((q) => iso(...q)).join(' ');
  return (
    <figure className="visual visual--cargo">
      <svg viewBox="0 0 880 440" role="img" aria-label="Illustration of boxes being packed onto a pallet under a curved fuselage">
        <path className="hull" d="M70 350C70 30 590 30 590 350" />
        <polygon className="deck" points={face([0, 0, 0], [6, 0, 0], [6, 4, 0], [0, 4, 0])} />
        {[...boxes]
          .sort((a, b) => a[2] - b[2] || a[0] + a[1] - (b[0] + b[1]))
          .map(([x, y, z, w, d, h], i) => (
            <g key={`${x}${y}${z}`} className="crate" style={{ animationDelay: `${i * 0.45}s` }}>
              <polygon points={face([x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h])} />
              <polygon points={face([x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h])} />
              <polygon points={face([x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h])} />
            </g>
          ))}
        <text x="630" y="92">
          Pallet positions
        </text>
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} className={i % 5 === 4 ? 'slot' : 'slot slot--full'} x={630 + (i % 2) * 86} y={110 + Math.floor(i / 2) * 36} width="76" height="28" />
        ))}
        <text className="note" x="630" y="356">
          CG inside limits
        </text>
        <path className="faint" d="M630 376H792M711 368v16" />
        <circle className="cg" cx="711" cy="376" r="6" />
      </svg>
      <Tag>Illustration — not output from the planner</Tag>
    </figure>
  );
}

/** A sensor trace with the peaks picked out, and the loss measured under each. */
function Signal() {
  const peaks = [150, 370, 540, 720];
  const depth = [70, 130, 45, 95];
  const y = (x: number) => 190 - peaks.reduce((sum, p, i) => sum + depth[i] * Math.exp(-(((x - p) / 16) ** 2)), 0) + Math.sin(x / 7) * 4 + Math.sin(x / 3.1) * 2;
  const trace = Array.from({ length: 201 }, (_, i) => `${i ? 'L' : 'M'}${40 + i * 4} ${y(40 + i * 4).toFixed(1)}`).join('');
  return (
    <figure className="visual visual--signal">
      <svg viewBox="0 0 880 440" role="img" aria-label="Illustration of a sensor signal with detected peaks and measured metal loss">
        <path className="faint" d="M40 90H840M40 140H840M40 190H840M40 300H840" />
        <path className="trace" d={trace} />
        <rect className="scan-x" x="40" y="40" width="2" height="180" />
        {peaks.map((p, i) => (
          <g key={p} className="field" style={{ animationDelay: `${i * 0.8}s` }}>
            <circle cx={p} cy={y(p)} r="11" />
            <path d={`M${p} ${y(p) + 12}V300`} />
            <rect x={p - 22} y="300" width="44" height={depth[i] * 0.7} />
          </g>
        ))}
        <text x="40" y="34">
          Sensor signal
        </text>
        <text x="40" y="284">
          Metal loss
        </text>
      </svg>
      <Tag>Illustration with synthetic data — not inspection results</Tag>
    </figure>
  );
}

/** A question, then ranked papers lighting up. */
function Search() {
  return (
    <figure className="visual visual--search">
      <svg viewBox="0 0 880 440" role="img" aria-label="Illustration of a natural-language query returning ranked research papers">
        <rect className="page" x="60" y="36" width="760" height="56" />
        <circle cx="94" cy="62" r="11" />
        <path d="M102 71l10 10" />
        <text x="130" y="69">
          Ask in plain language
        </text>
        <rect className="caret" x="340" y="50" width="2" height="28" />
        {[0.94, 0.81, 0.73, 0.62, 0.55].map((score, i) => (
          <g key={score} className="field" style={{ animationDelay: `${i * 0.5}s` }}>
            <rect x="60" y={116 + i * 58} width="760" height="44" />
            <text x="82" y={143 + i * 58}>
              {`Paper ${i + 1}`}
            </text>
            <path d={`M190 ${138 + i * 58}h${220 + ((i * 67) % 150)}`} />
            <rect x="630" y={132 + i * 58} width={score * 120} height="12" />
            <text x="760" y={143 + i * 58}>
              {score.toFixed(2)}
            </text>
          </g>
        ))}
      </svg>
      <Tag>Illustration with sample scores — not real search results</Tag>
    </figure>
  );
}

const VISUALS = { cargo: Cargo, inspection: Inspection, signal: Signal, sphere: Sphere, search: Search, invoice: Invoice, follow: Follow };

export function Visual({ kind }: { kind: Project['visual'] }) {
  const Chosen = VISUALS[kind];
  return <Chosen />;
}
