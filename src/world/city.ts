/**
 * Inferra: an invented city, generated from line segments. Nothing here is modelled on a real place.
 * All geometry is procedural and seeded, so the skyline is the same on every visit.
 */
import * as THREE from 'three';
import { projects, stations } from '@/content';

export const GAP = 420; // distance between stations
export const AHEAD = 112; // landmarks stand this far beyond the stop
export const LATERAL = 54;
/** Which side of the track each landmark stands on: opposite the station's text. */
export const SIDE = [1, -1, 1, -1, 1, -1, 1];

export const trackX = (s: number) => 26 * Math.sin(s / 310) + 11 * Math.sin(s / 137);
export const trackPoint = (s: number, lat = 0, y = 0) => new THREE.Vector3(trackX(s) + lat, y, -s);

type V = THREE.Vector3;
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const TAU = Math.PI * 2;

/** Collects segments and turns them into one draw call. */
class Pen {
  pts: number[] = [];
  line(a: V, b: V) {
    this.pts.push(a.x, a.y, a.z, b.x, b.y, b.z);
    return this;
  }
  path(p: V[], closed = false) {
    for (let i = 1; i < p.length; i++) this.line(p[i - 1], p[i]);
    if (closed && p.length > 2) this.line(p[p.length - 1], p[0]);
    return this;
  }
  /** Regular polygon in the ground plane. */
  poly(x: number, y: number, z: number, r: number, n: number, rot = 0) {
    const p = Array.from({ length: n }, (_, i) => {
      const a = rot + (i / n) * TAU;
      return v(x + Math.cos(a) * r, y, z + Math.sin(a) * r);
    });
    this.path(p, true);
    return p;
  }
  /** Polygon column with floors; `top` scales the roof, `twist` rotates each floor. */
  tower(x: number, y: number, z: number, r: number, h: number, n: number, floors = 1, top = 1, twist = 0, rot = 0) {
    let prev = this.poly(x, y, z, r, n, rot);
    for (let f = 1; f <= floors; f++) {
      const t = f / floors;
      const next = this.poly(x, y + h * t, z, r * (1 + (top - 1) * t), n, rot + twist * t);
      next.forEach((p, i) => this.line(prev[i], p));
      prev = next;
    }
    return this;
  }
  box(x: number, y: number, z: number, w: number, h: number, d: number, floors = 1, braced = false) {
    const ring = (yy: number) => [
      v(x - w / 2, yy, z - d / 2),
      v(x + w / 2, yy, z - d / 2),
      v(x + w / 2, yy, z + d / 2),
      v(x - w / 2, yy, z + d / 2),
    ];
    let prev = ring(y);
    this.path(prev, true);
    for (let f = 1; f <= floors; f++) {
      const next = ring(y + (h * f) / floors);
      this.path(next, true);
      next.forEach((p, i) => this.line(prev[i], p));
      if (braced) next.forEach((p, i) => this.line(prev[i], next[(i + 1) % 4]));
      prev = next;
    }
    return this;
  }
  mesh(color: string | number, opacity = 1) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pts, 3));
    return new THREE.LineSegments(
      g,
      new THREE.LineBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
  }
}

function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

let dotTexture: THREE.Texture;
function glowTexture() {
  if (dotTexture) return dotTexture;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.18, 'rgba(255,255,255,.55)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return (dotTexture = new THREE.CanvasTexture(c));
}

function points(p: V[], color: string | number, size: number, opacity = 1) {
  const g = new THREE.BufferGeometry().setFromPoints(p);
  return new THREE.Points(
    g,
    new THREE.PointsMaterial({
      color,
      size,
      map: glowTexture(),
      transparent: true,
      opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
}

export type City = {
  group: THREE.Group;
  /** Where the camera looks when parked at each station. */
  focus: V[];
  boxes: Map<string, THREE.Box3 | (() => THREE.Box3)>;
  update: (time: number) => void;
};

export function buildCity(): City {
  const group = new THREE.Group();
  const focus: V[] = [];
  const boxes: City['boxes'] = new Map();
  const ticks: ((t: number) => void)[] = [];
  const rand = seeded(972);
  const END = GAP * (stations.length - 1) + 460;

  const centre = (i: number) => trackPoint(i * GAP + AHEAD, SIDE[i] * LATERAL);
  const boxAt = (c: V, w: number, h: number, y = 0) =>
    new THREE.Box3(v(c.x - w / 2, y, c.z - w / 4), v(c.x + w / 2, y + h, c.z + w / 4));
  const spawn = (at: V, ...children: THREE.Object3D[]) => {
    const g = new THREE.Group();
    g.position.copy(at);
    if (children.length) g.add(...children);
    group.add(g);
    return g;
  };

  /* ---------- 01 Origin Halo: a ribbed terminal inside three tilted rings ---------- */
  {
    const c = centre(0);
    const accent = stations[0].accent;
    const hall = new Pen();
    for (let k = 0; k <= 14; k++) {
      const z = -28 + k * 4;
      const r = 22 - Math.abs(k - 7) * 0.9;
      const arch = Array.from({ length: 19 }, (_, i) => {
        const a = (i / 18) * Math.PI;
        return v(Math.cos(a) * r, Math.pow(Math.sin(a), 0.65) * r * 0.9, z);
      });
      hall.path(arch);
      for (let i = 0; i <= 18; i += 3) if (k) hall.line(arch[i], v(arch[i].x * 0.96, arch[i].y * 0.96, z - 4));
    }
    for (let x = -22; x <= 22; x += 4) hall.line(v(x, 0, 28), v(x, 6, 28));
    hall.box(0, 0, 28, 46, 6, 1);
    hall.tower(0, 19, 0, 3.2, 34, 6, 8, 0.05);
    const g = spawn(c, hall.mesh(accent, 0.75));
    [30, 38, 47].forEach((r, i) => {
      const ring = new Pen();
      const outer = ring.poly(0, 0, 0, r, 90);
      const inner = ring.poly(0, 0, 0, r - 1.4, 90);
      for (let j = 0; j < 90; j += 3) ring.line(outer[j], inner[j]);
      const mesh = ring.mesh(i === 1 ? '#ffd9a0' : accent, 0.5 - i * 0.08);
      const pivot = new THREE.Group();
      pivot.position.y = 24;
      pivot.rotation.set(0.28 - i * 0.2, 0, -0.32 + i * 0.3);
      pivot.add(mesh);
      g.add(pivot);
      ticks.push((t) => (mesh.rotation.y = t * (0.05 + i * 0.025) * (i % 2 ? -1 : 1)));
    });
    boxes.set('halo', boxAt(c, 62, 56));
    focus[0] = v(c.x, 22, c.z);
  }

  /* ---------- 02 Helix Span: the train passes through a double helix; prisms hang beside it ---------- */
  {
    const s0 = GAP + 62;
    const accent = stations[1].accent;
    const span = new Pen();
    const strand = (phase: number) =>
      Array.from({ length: 261 }, (_, i) => {
        const s = s0 + i;
        const a = i * 0.085 + phase;
        return trackPoint(s, Math.cos(a) * 17, 9 + Math.sin(a) * 17);
      });
    const strands = [0, Math.PI / 2, Math.PI, Math.PI * 1.5].map(strand);
    strands.forEach((p) => span.path(p));
    for (let i = 0; i <= 260; i += 10) {
      span.path(strands.map((p) => p[i]), true);
      span.line(strands[0][i], strands[2][i]);
    }
    for (let i = 0; i <= 260; i += 26) span.line(trackPoint(s0 + i, -9, -2), trackPoint(s0 + i, -14, -22));
    group.add(span.mesh(accent, 0.42));

    const c = centre(1);
    const g = spawn(c);
    [
      [0, 28, 0, 15],
      [-20, 15, 8, 8],
      [19, 38, -6, 9],
      [14, 11, 10, 5],
      [-15, 44, -4, 4],
    ].forEach(([x, y, z, r], i) => {
      const src = new THREE.EdgesGeometry(new THREE.OctahedronGeometry(r, i ? 0 : 1));
      const mesh = new THREE.LineSegments(src, new Pen().mesh(i % 2 ? '#ffe3ae' : accent, 0.9).material);
      mesh.position.set(x, y, z);
      mesh.scale.y = 1.35;
      g.add(mesh);
      ticks.push((t) => {
        mesh.rotation.y = t * 0.14 * (i % 2 ? 1 : -1) + i;
        mesh.position.y = y + Math.sin(t * 0.5 + i * 2) * 1.4;
      });
    });
    const pool = new Pen();
    for (let r = 8; r <= 36; r += 7) pool.poly(0, 0.1, 0, r, 48);
    g.add(pool.mesh(accent, 0.25));
    boxes.set('prisms', boxAt(c, 52, 52));
    focus[1] = v(c.x, 24, c.z);
  }

  /* ---------- 03 Stack Foundry: one cantilevered tower per project ---------- */
  {
    const c = centre(2);
    projects.forEach((p, i) => {
      const x = c.x + (i - (projects.length - 1) / 2) * Math.min(19, 60 / (projects.length - 1));
      const z = c.z + (i % 2 ? -12 : 6);
      const h = [58, 44, 66, 38, 52, 40, 60][i % 7];
      const pen = new Pen();
      let y = 0;
      while (y < h) {
        const bh = 5 + rand() * 8;
        const w = 5.5 + rand() * 3.5;
        pen.box(x + (rand() - 0.5) * 2.5, y, z + (rand() - 0.5) * 6, w, bh, w * 0.8, Math.ceil(bh / 2.4), rand() > 0.7);
        y += bh + 0.8;
      }
      pen.line(v(x, y, z), v(x, y + 9, z));
      group.add(pen.mesh(p.accent, 0.5));
      group.add(points([v(x, y + 9, z)], p.accent, 5));
      boxes.set(`stack${i}`, new THREE.Box3(v(x - 4.5, 0, z - 3), v(x + 4.5, y + 5, z + 3)));
    });
    focus[2] = v(c.x, 28, c.z);
  }

  /* ---------- 04 Orbit Works: lattice dome, dish masts and a rolling sphere robot ---------- */
  {
    const c = centre(3);
    const accent = stations[3].accent;
    const dome = new Pen();
    const edges = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(27, 3), 1).getAttribute('position');
    for (let i = 0; i < edges.count; i += 2) {
      const a = new THREE.Vector3().fromBufferAttribute(edges, i);
      const b = new THREE.Vector3().fromBufferAttribute(edges, i + 1);
      if (a.y >= -0.5 && b.y >= -0.5) dome.line(a, b);
    }
    dome.poly(0, 0, 0, 33, 40);
    dome.poly(0, 1.5, 0, 33, 40);
    for (const side of [-1, 1]) dome.tower(side * 38, 0, -6, 2.4, 38, 4, 12, 0.3);
    const g = spawn(c, dome.mesh(accent, 0.45));
    for (const side of [-1, 1]) {
      const dish = new Pen();
      for (let k = 1; k <= 4; k++) {
        const ring = dish.poly(0, k * k * 0.28, 0, k * 2.4, 24);
        if (k === 4) ring.forEach((p, i) => i % 3 === 0 && dish.line(p, v(0, 0, 0)));
      }
      const mesh = dish.mesh('#c9fff2', 0.7);
      const pivot = new THREE.Group();
      pivot.position.set(side * 38, 39, -6);
      pivot.rotation.z = -side * 0.7;
      pivot.add(mesh);
      g.add(pivot);
      ticks.push((t) => (pivot.rotation.y = Math.sin(t * 0.2 + side) * 0.8));
    }
    // the sphere robot: shell, equator, and a pendulum that stays level while the shell turns
    const shell = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(5.2, 1)),
      new Pen().mesh('#eafffa', 0.95).material,
    );
    const core = new Pen();
    core.poly(0, 0, 0, 5.4, 36);
    core.box(0, -3.2, 0, 3.4, 2.2, 2.4);
    core.line(v(0, 0, 0), v(0, -1, 0));
    const robot = new THREE.Group();
    robot.add(shell, core.mesh('#ffffff', 0.85));
    const toTrack = -SIDE[3];
    const home = v(c.x + toTrack * 11, 5.4, c.z + 42);
    group.add(robot);
    const robotBox = new THREE.Box3();
    const place = (t: number) => {
      const phase = Math.sin(t * 0.45);
      robot.position.set(home.x + phase * 7, home.y, home.z);
      shell.rotation.z = -(phase * 7) / 5.2;
    };
    place(0);
    ticks.push(place);
    boxes.set('rover', () => robotBox.setFromCenterAndSize(robot.position, v(12, 12, 4)));
    boxes.set('dome', boxAt(c, 84, 50));
    focus[3] = v(c.x + toTrack * 4, 19, c.z);
  }

  /* ---------- 05 Switch Gardens: signal trees wired into a layered node network ---------- */
  {
    const c = centre(4);
    const accent = stations[4].accent;
    const pen = new Pen();
    const layers = [4, 6, 6, 3].map((n, l) =>
      Array.from({ length: n }, (_, i) =>
        v((l - 1.5) * 20, 14 + (i - (n - 1) / 2) * 7.5 + 12, (rand() - 0.5) * 22),
      ),
    );
    const edges: [V, V][] = [];
    for (let l = 0; l < 3; l++) layers[l].forEach((a) => layers[l + 1].forEach((b) => rand() > 0.35 && edges.push([a, b])));
    edges.forEach(([a, b]) => pen.line(a, b));
    layers.flat().forEach((p) => pen.poly(p.x, p.y, p.z, 1.6, 10));
    for (let i = 0; i < 9; i++) {
      const x = (i - 4) * 10.5;
      const z = 18 + (i % 3) * 6;
      const h = 9 + rand() * 12;
      pen.line(v(x, 0, z), v(x, h, z));
      pen.line(v(x, h * 0.65, z), v(x + 3, h * 0.82, z));
      pen.box(x, h, z, 1.8, 4, 1, 3);
      pen.box(x + 3, h * 0.82, z, 1.4, 2.6, 1, 2);
    }
    const g = spawn(c, pen.mesh(accent, 0.4));
    g.add(points(layers.flat(), '#dff2ff', 5.5));
    const pulses = points(edges.map(() => v(0, 0, 0)), '#ffffff', 2.4);
    const attr = pulses.geometry.getAttribute('position') as THREE.BufferAttribute;
    const move = (t: number) => {
      edges.forEach(([a, b], i) => {
        const k = (t * 0.28 + i * 0.137) % 1;
        attr.setXYZ(i, a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, a.z + (b.z - a.z) * k);
      });
      attr.needsUpdate = true;
    };
    move(0);
    pulses.frustumCulled = false;
    g.add(pulses);
    ticks.push(move);
    boxes.set('net', boxAt(c, 68, 52));
    focus[4] = v(c.x, 24, c.z);
  }

  /* ---------- 06 Archive Spire: a twisting stepped tower with halo discs ---------- */
  {
    const c = centre(5);
    const accent = stations[5].accent;
    const pen = new Pen();
    let y = 0;
    let r = 17;
    for (let i = 0; i < 9; i++) {
      const h = 11 - i * 0.55;
      pen.tower(0, y, 0, r, h, 4, 4, 0.88, 0.5, i * 0.5);
      y += h;
      r *= 0.83;
    }
    pen.line(v(0, y, 0), v(0, y + 16, 0));
    for (let k = 0; k < 8; k++) pen.tower((k - 3.5) * 8.5, 0, 24, 1.1, 8, 8, 1);
    pen.box(0, 8, 24, 66, 1.4, 4);
    const g = spawn(c, pen.mesh(accent, 0.6));
    g.add(points([v(0, y + 16, 0)], '#ffd6e8', 9));
    [
      [26, 24],
      [48, 17],
      [68, 11],
    ].forEach(([h, rr], i) => {
      const disc = new Pen();
      const a = disc.poly(0, 0, 0, rr, 64);
      disc.poly(0, 0, 0, rr + 2, 64).forEach((p, j) => j % 2 === 0 && disc.line(p, a[j]));
      const mesh = disc.mesh('#ffe1ee', 0.42);
      mesh.position.y = h;
      g.add(mesh);
      ticks.push((t) => (mesh.rotation.y = t * 0.08 * (i % 2 ? -1 : 1)));
    });
    boxes.set('spire', boxAt(c, 52, y + 18));
    focus[5] = v(c.x, 34, c.z);
  }

  /* ---------- 07 Beacon Reach: parabolic vault over the platforms, and the light at the end ---------- */
  {
    const accent = stations[6].accent;
    const vault = new Pen();
    const s0 = GAP * 6 + 40;
    const ribs: V[][] = [];
    for (let k = 0; k <= 20; k++) {
      const s = s0 + k * 11;
      const rib = Array.from({ length: 21 }, (_, i) => {
        const t = i / 10 - 1;
        return trackPoint(s, t * 21 - 4, (1 - t * t) * (24 + Math.sin(k * 0.55) * 4));
      });
      vault.path(rib);
      ribs.push(rib);
    }
    for (let i = 2; i <= 18; i += 4) vault.path(ribs.map((rb) => rb[i]));
    for (const lat of [-17, 9]) {
      vault.path(Array.from({ length: 24 }, (_, k) => trackPoint(s0 - 40 + k * 12, lat, 1.4)));
      vault.path(Array.from({ length: 24 }, (_, k) => trackPoint(s0 - 40 + k * 12, lat + Math.sign(lat) * 6, 1.4)));
    }
    group.add(vault.mesh(accent, 0.38));
    const lamps = Array.from({ length: 22 }, (_, k) => trackPoint(s0 + k * 10, k % 2 ? 7 : -15, 8));
    group.add(points(lamps, '#ffcf9a', 3.4));

    const c = centre(6);
    const mast = new Pen();
    mast.tower(0, 0, 0, 9, 46, 8, 10, 0.34, 0.8);
    mast.tower(0, 46, 0, 6, 7, 8, 2);
    mast.tower(0, 53, 0, 6, 6, 8, 1, 0.05);
    const g = spawn(c, mast.mesh('#ffd2bd', 0.75));
    g.add(points([v(0, 50, 0)], accent, 26));
    const beam = new Pen();
    for (const dir of [-1, 1])
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU;
        beam.line(v(0, 0, 0), v(dir * 70, Math.sin(a) * 7, Math.cos(a) * 7));
      }
    const beams = beam.mesh(accent, 0.16);
    beams.position.y = 50;
    g.add(beams);
    ticks.push((t) => (beams.rotation.y = t * 0.35));
    boxes.set('beacon', boxAt(c, 30, 62));
    focus[6] = v(c.x, 27, c.z);
  }

  /* ---------- Railway: two lines, sleepers, overhead wires, lamps ---------- */
  {
    const rail = new Pen();
    const tie = new Pen();
    const wire = new Pen();
    for (const lat of [0, -9]) {
      for (const half of [-1.3, 1.3]) {
        const p: V[] = [];
        for (let s = -140; s <= END; s += 4) p.push(trackPoint(s, lat + half, 0.25));
        rail.path(p);
      }
      for (let s = -140; s <= END; s += 3.4) tie.line(trackPoint(s, lat - 2, 0.1), trackPoint(s, lat + 2, 0.1));
      const contact: V[] = [];
      for (let s = -140; s <= END; s += 18) contact.push(trackPoint(s, lat, 13.4));
      wire.path(contact);
    }
    const lamps: V[] = [];
    for (let s = -108, k = 0; s <= END; s += 36, k++) {
      const lat = k % 2 ? 6 : -15;
      wire.line(trackPoint(s, lat), trackPoint(s, lat, 16));
      wire.line(trackPoint(s, lat, 15), trackPoint(s, k % 2 ? 0 : -9, 13.4));
      if (k % 2 === 0) lamps.push(trackPoint(s, lat, 16));
    }
    group.add(rail.mesh('#cfe9e4', 0.55), tie.mesh('#8fb8b2', 0.22), wire.mesh('#7ea9a5', 0.2));
    group.add(points(lamps, '#ffd8a8', 2.6, 0.9));
  }

  /* ---------- Ground grid and elevated roads with traffic ---------- */
  {
    const grid = new Pen();
    for (let s = -140; s <= END; s += 28) grid.line(v(-320, -0.4, -s), v(320, -0.4, -s));
    for (let x = -312; x <= 312; x += 39) if (Math.abs(x) > 40) grid.line(v(x, -0.4, 140), v(x, -0.4, -END));
    group.add(grid.mesh('#1f5c60', 0.2));

    const road = new Pen();
    const lanes = [
      { lat: -116, y: 12 },
      { lat: 128, y: 8 },
    ];
    lanes.forEach(({ lat, y }) => {
      for (const half of [-5, 5]) {
        const p: V[] = [];
        for (let s = -140; s <= END; s += 12) p.push(trackPoint(s, lat + half + Math.sin(s / 190) * 14, y));
        road.path(p);
      }
      for (let s = -140; s <= END; s += 48) {
        const x = lat + Math.sin(s / 190) * 14;
        road.line(trackPoint(s, x, 0), trackPoint(s, x, y));
        road.line(trackPoint(s, x - 5, y), trackPoint(s, x + 5, y));
      }
    });
    group.add(road.mesh('#3f8f8a', 0.32));
    const cars = Array.from({ length: 150 }, (_, i) => ({
      lane: lanes[i % 2],
      at: rand() * (END + 140),
      speed: (14 + rand() * 22) * (i % 4 < 2 ? 1 : -1),
    }));
    const traffic = points(cars.map(() => v(0, 0, 0)), '#ffe8c4', 2.6);
    const attr = traffic.geometry.getAttribute('position') as THREE.BufferAttribute;
    const drive = (t: number) => {
      const len = END + 140;
      cars.forEach((car, i) => {
        const s = ((((car.at + t * car.speed) % len) + len) % len) - 140;
        const x = trackX(s) + car.lane.lat + Math.sin(s / 190) * 14 + (car.speed > 0 ? 2.4 : -2.4);
        attr.setXYZ(i, x, car.lane.y + 0.6, -s);
      });
      attr.needsUpdate = true;
    };
    drive(0);
    traffic.frustumCulled = false;
    group.add(traffic);
    ticks.push(drive);
  }

  /* ---------- Skyline: five invented building types, kept clear of the landmarks ---------- */
  {
    const near = new Pen();
    const far = new Pen();
    const windows: V[] = [];
    for (let s = -130; s <= END; s += 13) {
      for (const side of [-1, 1]) {
        if (rand() > 0.72) continue;
        const lat = side * (32 + rand() * rand() * 230);
        const blocked = SIDE.some((sd, i) => {
          const d = s - i * GAP;
          return sd === side && d > -30 && d < AHEAD + 75 && Math.abs(lat) < 135;
        });
        if (blocked || Math.abs(Math.abs(lat) - 122) < 24) continue;
        const pen = Math.abs(lat) < 90 ? near : far;
        const x = trackX(s) + lat;
        const z = -s + (rand() - 0.5) * 8;
        const tall = Math.abs(lat) > 90 ? 1.7 : 0.7;
        const h = (5 + rand() * 26) * tall;
        const r = 3 + rand() * 6;
        switch (Math.floor(rand() * 5)) {
          case 0:
            pen.box(x, 0, z, r * 1.7, h, r * 1.3, Math.ceil(h / 7));
            break;
          case 1:
            pen.tower(x, 0, z, r, h, 6, 3, 0.8);
            break;
          case 2:
            pen.box(x, 0, z, r * 2, h * 0.5, r * 2).box(x, h * 0.5, z, r * 1.3, h * 0.35, r * 1.3).box(x, h * 0.85, z, r * 0.6, h * 0.3, r * 0.6);
            break;
          case 3:
            pen.tower(x, 0, z, r * 0.7, h, 3, 5, 1.5, 1.2);
            break;
          default:
            pen.tower(x, 0, z, r, h * 0.35, 14, 3);
            pen.line(v(x, h * 0.35, z), v(x, h * 0.75, z));
        }
        if (rand() > 0.55) windows.push(v(x + (rand() - 0.5) * r, rand() * h, z + r));
      }
    }
    group.add(near.mesh('#4b9a96', 0.24), far.mesh('#35767c', 0.2));
    group.add(points(windows, '#ffd59a', 2.2, 0.8));
  }

  return { group, focus, boxes, update: (t) => ticks.forEach((f) => f(t)) };
}

/** Stars and a planetary ring. Added separately so the sky can travel with the camera. */
export function buildSky() {
  const sky = new THREE.Group();
  const rand = seeded(31);
  const stars = Array.from({ length: 700 }, () =>
    v((rand() - 0.5) * 1300, 30 + rand() * 420, -250 - rand() * 380),
  );
  const starPoints = points(stars, '#bfe6e0', 2.2, 0.75);
  (starPoints.material as THREE.PointsMaterial).fog = false;
  const ring = new Pen();
  [250, 258, 262, 281, 285].forEach((r) => ring.poly(0, 0, 0, r, 180));
  const mesh = ring.mesh('#5aa7a0', 0.16);
  (mesh.material as THREE.LineBasicMaterial).fog = false;
  mesh.position.set(90, 90, -520);
  mesh.rotation.set(0.22, 0, -0.3);
  sky.add(starPoints, mesh);
  return sky;
}
