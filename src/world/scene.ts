import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { GAP, SIDE, buildCity, buildSky, trackPoint, trackX } from './city';
import { TARGETS } from './targets';
import { drive } from './drive';
import { dwell } from '@/lib/journey';
import { SETTINGS, createGovernor, currentTier, isSoftwareRenderer, lower, pinnedTier, setTier, type Tier } from '@/lib/quality';

const BACKGROUND = 0x050f11;

export function createWorld(canvas: HTMLCanvasElement, overlay: HTMLElement) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pinned = pinnedTier();
  let tier: Tier = currentTier();
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: tier === 'high' || tier === 'medium',
    powerPreference: 'high-performance',
  });
  const gl = renderer.getContext();
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  if (!pinned && info && isSoftwareRenderer(String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)))) {
    setTier((tier = 'static'));
  }

  const scene = new THREE.Scene();
  // scene.background (not setClearColor) stays the same colour with and without the bloom pass.
  scene.background = new THREE.Color(BACKGROUND);
  // Lines are additive, so fading to black is fading to nothing.
  scene.fog = new THREE.Fog(0x000000, 90, 640);
  const camera = new THREE.PerspectiveCamera(50, 1, 0.5, 1600);
  const city = buildCity();
  const sky = buildSky();
  scene.add(city.group, sky);

  // Bloom belongs to the top tier only; it is the first thing to go.
  let composer: EffectComposer | undefined;
  let bloom: UnrealBloomPass | undefined;
  if (tier === 'high') {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass((bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.5, 0.4, 0.2)));
    composer.addPass(new OutputPass());
  }

  let width = 1;
  let height = 1;
  /** Something changed that needs a fresh picture even if the train is still. */
  let dirty = true;
  const resize = () => {
    width = canvas.clientWidth || innerWidth;
    height = canvas.clientHeight || innerHeight;
    // The total pixel cap keeps dense phones and 4K screens from exhausting GPU memory.
    const { ratio: max, pixels } = SETTINGS[tier];
    const ratio = Math.min(devicePixelRatio, max, Math.sqrt(pixels / (width * height)));
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    composer?.setPixelRatio(ratio);
    composer?.setSize(width, height);
    camera.aspect = width / height;
    camera.fov = width < height ? 70 : 50;
    camera.updateProjectionMatrix();
    dirty = true;
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  const stepDown = () => {
    setTier((tier = lower(tier)));
    if (composer) {
      bloom?.dispose();
      composer.dispose(); // frees the bloom render targets
      composer = bloom = undefined;
    }
    resize();
  };

  const pointer = new THREE.Vector2();
  const eased = new THREE.Vector2();
  let pointerAt = -1e6;
  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    pointer.set(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5);
    pointerAt = performance.now();
  };
  addEventListener('pointermove', onPointer, { passive: true });

  /** Is the canvas completely hidden behind solid content? Then drawing it is wasted work. */
  const isCovered = () => {
    if (document.querySelector('dialog[open]')) return true;
    const solid = [...document.querySelectorAll('[data-opaque]')].map((el) => el.getBoundingClientRect());
    return [1, innerHeight / 2, innerHeight - 1].every((y) => solid.some((r) => r.top <= y && r.bottom >= y));
  };

  const ahead = new THREE.Vector3();
  const look = new THREE.Vector3();
  const corner = new THREE.Vector3();
  const nodes = new Map<string, HTMLElement>();
  const painted = new WeakMap<HTMLElement, string>();
  const tooSlow = createGovernor(performance.now());
  let previous = performance.now();
  let drawnAt = 0;
  let drawnView = '';
  let coverAt = 0;
  let covered = false;
  let clock = 0;
  let speed = 0;
  let hudAt = 0;
  let frame = 0;
  drive.shown = drive.u;

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    const gap = now - previous;
    previous = now;
    if (!pinned && tier !== 'static' && tooSlow(gap, now, tier)) stepDown();

    // Where the train is: cheap, and the page's progress read-outs need it every frame.
    const dt = Math.min(0.1, Math.max(0, gap) / 1000);
    const before = drive.shown;
    drive.shown += (drive.u - drive.shown) * (calm || tier === 'static' ? 1 : 1 - Math.exp(-dt * 4.5));
    speed += (Math.min(320, (Math.abs(drive.shown - before) / Math.max(dt, 0.001)) * 260) - speed) * 0.08;
    if (tier === 'static') speed = 0;
    if (now - hudAt > 150) {
      hudAt = now;
      write('speed', String(Math.round(speed)).padStart(3, '0'));
      write('km', (drive.shown * 6.4).toFixed(2).padStart(5, '0'));
    }
    dispatchEvent(new CustomEvent('inferra:frame', { detail: { u: drive.shown, speed } }));

    if (now - coverAt > 200) {
      coverAt = now;
      covered = isCovered();
    }
    if (covered && !dirty) return;

    const station = Math.min(SIDE.length - 1, Math.max(0, Math.round(drive.shown)));
    const view = `${station}${drive.parked}`;
    if (!dirty && view === drawnView) {
      if (tier === 'static') return;
      const moving = Math.abs(drive.u - drive.shown) > 0.002 || now - pointerAt < 600;
      const rate = moving ? SETTINGS[tier].fps : SETTINGS[tier].idle;
      if (now - drawnAt < 1000 / rate - 4) return;
    }
    const elapsed = Math.min(0.1, (now - drawnAt) / 1000);
    drawnAt = now;
    drawnView = view;
    dirty = false;
    draw(tier === 'static' ? station : drive.shown, station, elapsed);
  }

  function write(key: string, value: string) {
    document.querySelectorAll(`[data-hud="${key}"]`).forEach((el) => {
      if (el.textContent !== value) el.textContent = value;
    });
  }

  function draw(u: number, station: number, elapsed: number) {
    const still = calm || tier === 'static';
    if (!still) clock += elapsed;
    const s = u * GAP;
    const near = dwell(u);
    eased.lerp(pointer, 1 - Math.exp(-elapsed * 2.5));
    const sway = still ? 0 : 1;
    const drift = drive.parked ? Math.sin(clock * 0.12) * 7 : 0;

    camera.position.set(
      trackX(s) + eased.x * 5 * sway + drift,
      9.5 - eased.y * 3 * sway + Math.sin(clock * 1.7) * 0.05 * Math.min(1, speed / 60),
      -s,
    );
    ahead.copy(trackPoint(s + 90, 0, 9));
    look.lerpVectors(ahead, city.focus[station], near);
    camera.lookAt(look);
    camera.rotateZ(((trackX(s + 30) - trackX(s - 30)) / 60) * -0.045 * (1 - near));

    // Slide the projection so the landmark sits beside the text (above it on tall screens).
    const tall = width < height;
    // The project towers are widest and share the screen with the largest headline.
    const shiftX = tall ? 0 : -SIDE[station] * (station === 2 ? 0.27 : 0.2) * near * width;
    const shiftY = tall ? 0.19 * near * height : -0.04 * near * height;
    camera.setViewOffset(width, height, drive.parked && !tall ? -0.31 * width : shiftX, shiftY, width, height);

    sky.position.set(camera.position.x * 0.6, 0, camera.position.z);
    city.update(clock);

    if (composer) composer.render();
    else renderer.render(scene, camera);

    detect(station, near);
  }

  /** Detection boxes: project each landmark's bounds and frame it, like a vision system would. */
  function detect(station: number, near: number) {
    for (const target of TARGETS) {
      let node = nodes.get(target.key);
      if (!node?.isConnected) {
        const found = overlay.querySelector<HTMLElement>(`[data-target="${target.key}"]`);
        if (!found) continue;
        nodes.set(target.key, (node = found));
      }
      let style = 'visibility:hidden';
      if (!drive.parked && target.station === station && near > 0.02) {
        const source = city.boxes.get(target.key)!;
        const box = typeof source === 'function' ? source() : source;
        let x0 = Infinity;
        let y0 = Infinity;
        let x1 = -Infinity;
        let y1 = -Infinity;
        let behind = false;
        for (let i = 0; i < 8; i++) {
          corner.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z);
          corner.project(camera);
          if (corner.z > 1) behind = true;
          const px = (corner.x * 0.5 + 0.5) * width;
          const py = (-corner.y * 0.5 + 0.5) * height;
          x0 = Math.min(x0, px);
          x1 = Math.max(x1, px);
          y0 = Math.min(y0, py);
          y1 = Math.max(y1, py);
        }
        if (!behind)
          style = `visibility:visible;opacity:${near.toFixed(2)};transform:translate3d(${Math.round(x0)}px,${Math.round(y0)}px,0);width:${Math.round(x1 - x0)}px;height:${Math.round(y1 - y0)}px`;
      }
      // Touch the DOM only when something visibly changed.
      if (painted.get(node) !== style) {
        painted.set(node, style);
        node.style.cssText = style;
      }
    }
  }

  frame = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    removeEventListener('pointermove', onPointer);
    scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      mesh.geometry?.dispose();
      (mesh.material as THREE.Material | undefined)?.dispose();
    });
    bloom?.dispose();
    composer?.dispose();
    renderer.dispose();
  };
}
