// Visual review + smoke checks against the exported site. Run after `npm run build`.
// Uses the installed Chrome (set BROWSER_CHANNEL=msedge for Edge). Exits non-zero on any problem.
import { chromium } from 'playwright-core';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { serve } from './serve.mjs';

const OUT = resolve(import.meta.dirname, '../screenshots');
const PORT = 4188;
const BASE = `http://127.0.0.1:${PORT}`;
rmSync(process.argv[2] ? `${OUT}/${process.argv[2]}` : OUT, { recursive: true, force: true });

const server = await serve(PORT);
// One browser per device, so a long WebGL session can't starve the next one.
const launch = () =>
  chromium.launch({
    channel: process.env.BROWSER_CHANNEL || 'chrome',
    args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=d3d11'],
  });
const problems = [];
const links = new Set();
const IDS = ['about', 'projects', 'experience', 'skills', 'education', 'contact'];
const SLUGS = ['air-cargo-loading', 'visual-inspection', 'pipeline-inspection', 'spherical-robot', 'paper-search', 'invoice-intelligence', 'luggage-carrier'];

async function open(name, viewport, extra = {}) {
  const browser = await launch();
  const context = await browser.newContext({ viewport, ...extra });
  const page = await context.newPage();
  page.on('crash', () => problems.push(`${name}: page crashed`));
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver|powerPreference option is currently ignored/.test(m.text()) && !m.location().url.includes('/nope') && problems.push(`${name} console ${m.type()}: ${m.text()}`));
  page.on('pageerror', (e) => problems.push(`${name} exception: ${e.message}`));
  page.on('response', (r) => r.status() >= 400 && !r.url().includes('/nope') && problems.push(`${name} HTTP ${r.status()} ${r.url()}`));
  mkdirSync(`${OUT}/${name}`, { recursive: true });
  let n = 0;
  const shot = async (label, options = {}) => {
    await page.screenshot({ path: `${OUT}/${name}/${String(++n).padStart(2, '0')}-${label}.png`, ...options });
  };
  const checkWidth = async (where) => {
    const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (over > 1) problems.push(`${name} ${where}: page scrolls sideways by ${over}px`);
    const spill = await page.$$eval('.topbar a, .topbar button', (els) =>
      els.some((el) => el.getClientRects().length && el.getBoundingClientRect().right > document.documentElement.clientWidth + 1),
    );
    if (spill) problems.push(`${name} ${where}: header controls spill off screen`);
  };
  const collect = async () => (await page.$$eval('a[href]', (a) => a.map((x) => x.getAttribute('href')))).forEach((h) => links.add(h));
  return { context: browser, page, shot, checkWidth, collect };
}

/** Scroll like a visitor (in steps, so scroll-triggered reveals fire), then settle. */
async function scrollTo(page, y) {
  let at = await page.evaluate(() => scrollY);
  const step = (y - at) / 12;
  for (let i = 1; i <= 12; i++) {
    await page.evaluate((to) => window.scrollTo({ top: to, behavior: 'instant' }), at + step * i);
    await page.waitForTimeout(40);
  }
  await page.waitForTimeout(1900);
}
const topOf = (page, selector) => page.$eval(selector, (el) => el.getBoundingClientRect().top + scrollY);

async function tour(name, viewport, extra) {
  const { context, page, shot, checkWidth, collect } = await open(name, viewport, extra);
  const q = `?quality=${name === 'desktop' ? 'high' : 'medium'}`;
  await page.goto(BASE + '/' + q);
  await page.waitForTimeout(700);
  await shot('loader');
  await page.waitForTimeout(2200);
  await shot('doors-opening');
  await page.waitForTimeout(3200);
  await shot('opening');
  await checkWidth('home');
  await collect();

  const vh = viewport.height;
  for (const [i, id] of IDS.entries()) {
    const top = await topOf(page, `#${id}`);
    if (i % 2 === 0) {
      await scrollTo(page, top - vh * 0.85);
      await shot(`transit-to-${id}`);
    }
    await scrollTo(page, id === 'projects' ? top : top + (id === 'skills' ? vh * 0.1 : vh * 0.02));
    await shot(id);
    const height = await page.$eval(`#${id}`, (el) => el.offsetHeight);
    if (id !== 'projects' && height > vh * 1.7) {
      for (let k = 1; k < Math.min(4, height / vh); k++) {
        await scrollTo(page, top + k * vh * 0.9);
        await shot(`${id}-${k + 1}`);
      }
    }
    if (id === 'projects') {
      for (const [k, kind] of ['cargo', 'inspection', 'signal', 'sphere', 'search', 'invoice', 'follow'].entries()) {
        await scrollTo(page, await topOf(page, `.show--${kind}`));
        await shot(`project-${k + 1}-${kind}`);
        await scrollTo(page, (await topOf(page, `.show--${kind}`)) + vh * 0.75);
        await shot(`project-${k + 1}-${kind}-detail`);
      }
    }
  }
  await scrollTo(page, await page.evaluate(() => document.documentElement.scrollHeight));
  await shot('end-of-line');
  await checkWidth('home end');

  // full page, with every reveal already played
  await scrollTo(page, 0);
  await page.screenshot({ path: `${OUT}/${name}/full-page.png`, fullPage: true });

  // network map
  await page.getByRole('button', { name: /network map/i }).click();
  await page.waitForTimeout(800);
  await shot('network-map');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(600);
  if (await page.$('dialog[open]')) problems.push(`${name}: Escape did not close the network map`);

  // rail hover + jump (desktop widths)
  if (viewport.width >= 900) {
    const railButton = page.locator('.rail button').nth(3);
    await railButton.hover();
    await page.waitForTimeout(600);
    await shot('rail-hover');
    await railButton.click();
    await page.waitForTimeout(900);
    await shot('rail-ride-in-motion');
    await page.waitForTimeout(2600);
    const off = await page.$eval('#experience', (el) => Math.abs(el.getBoundingClientRect().top));
    if (off > 40) problems.push(`${name}: rail jump landed ${off}px away from Experience`);
  }

  // page transition into a case file and back
  await page.getByRole('button', { name: /network map/i }).click();
  await page.waitForTimeout(500);
  await page.locator('dialog a', { hasText: 'Spherical Robot' }).click();
  await page.waitForTimeout(380);
  await shot('doors-closing');
  await page.waitForURL('**/projects/spherical-robot/');
  await page.waitForTimeout(2600);
  await shot('case-from-transition');
  await page.getByRole('link', { name: 'Back to the ride' }).click();
  await page.waitForURL('**/#projects');
  await page.waitForTimeout(2400);
  const back = await page.$eval('#projects', (el) => Math.abs(el.getBoundingClientRect().top));
  if (back > 60) problems.push(`${name}: "Back to the ride" landed ${back}px from Projects`);
  await shot('back-to-ride');

  for (const path of ['/projects/', ...SLUGS.map((s) => `/projects/${s}/`), '/nope/']) {
    const label = path.split('/').filter(Boolean).pop();
    await page.goto(BASE + path + q);
    await page.waitForTimeout(2600);
    await shot(`page-${label}`);
    await checkWidth(path);
    await collect();
    if (path !== '/nope/') {
      const h = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = vh * 0.9; y < h; y += vh * 0.9) await scrollTo(page, y);
      await page.screenshot({ path: `${OUT}/${name}/full-${label}.png`, fullPage: true });
    }
  }
  await context.close();
}

// `node scripts/screenshots.mjs mobile` limits the run to one device tour.
const only = process.argv[2];
for (const [name, viewport, extra] of [
  ['desktop', { width: 1440, height: 900 }],
  ['tablet', { width: 820, height: 1180 }, { hasTouch: true }],
  ['mobile', { width: 390, height: 844 }, { hasTouch: true, isMobile: true, deviceScaleFactor: 2 }],
]) {
  if (only && only !== name) continue;
  await tour(name, viewport, extra).catch((error) => problems.push(`${name} tour stopped: ${error.message}`));
}

// Large desktop, laptop and small phone: opening and contact only.
for (const [name, viewport] of [
  ['large', { width: 2560, height: 1440 }],
  ['laptop', { width: 1280, height: 720 }],
  ['small-phone', { width: 320, height: 640 }],
]) {
  const { context, page, shot, checkWidth } = await open(name, viewport, { reducedMotion: 'no-preference' });
  await page.addInitScript(() => sessionStorage.setItem('kz972', '1'));
  await page.goto(BASE + '/');
  await page.waitForTimeout(4200);
  await shot('opening');
  await checkWidth('opening');
  for (const id of ['about', 'contact']) {
    await scrollTo(page, await topOf(page, `#${id}`));
    await shot(id);
  }
  await context.close();
}

// Reduced motion: content must be visible without any animation.
{
  const { context, page, shot } = await open('reduced-motion', { width: 1440, height: 900 }, { reducedMotion: 'reduce' });
  await page.goto(BASE + '/');
  await page.waitForTimeout(2500);
  await shot('opening');
  await page.evaluate(() => document.getElementById('experience').scrollIntoView({ behavior: 'instant' }));
  await page.waitForTimeout(1200);
  await shot('experience');
  await context.close();
}

// Interactions: each one must actually do what it says.
{
  const { context, page, shot } = await open('interactions', { width: 1440, height: 900 }, { permissions: ['clipboard-read', 'clipboard-write'] });
  await page.addInitScript(() => {
    sessionStorage.setItem('kz972', '1');
    sessionStorage.removeItem('kz972-quality');
  });
  const check = (ok, what) => ok || problems.push(`interaction failed: ${what}`);
  const near = async (id, what) => {
    const off = await page.$eval(id, (el) => Math.abs(el.getBoundingClientRect().top));
    check(off < 80, `${what} (off by ${Math.round(off)}px)`);
  };

  await page.goto(BASE + '/?quality=high#education');
  await page.waitForTimeout(3500);
  await near('#education', 'deep link to #education');
  check(await page.getByRole('heading', { level: 1, name: /Kunal\s*Zambare/ }).count(), 'h1 is announced as the name');
  check(await page.locator('.credit a[href="https://www.eightythree-design.de/"]').count(), 'designer credit links to the studio');

  await page.goto(BASE + '/?quality=high');
  await page.waitForTimeout(3000);
  const top = await topOf(page, '#projects');
  await scrollTo(page, top);
  await page.waitForTimeout(1200);
  await shot('tower-detections');
  await page.locator('a.detection[href*="spherical-robot"]').click();
  await page.waitForURL('**/projects/spherical-robot/', { timeout: 5000 }).catch(() => check(false, 'clicking a tower opens its case file'));
  await page.waitForTimeout(1800);
  await page.goBack();
  await page.waitForTimeout(2500);
  const y = await page.evaluate(() => scrollY);
  check(Math.abs(y - top) < 900, `browser Back returns near the projects stop (at ${Math.round(y)}, expected ${Math.round(top)})`);
  check(await page.evaluate(() => getComputedStyle(document.querySelector('.doors')).visibility === 'hidden'), 'doors are open after Back');
  await shot('after-back');

  await scrollTo(page, await topOf(page, '.show--follow'));
  const demo = page.locator('.visual--follow svg');
  await demo.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1200);
  const box = await demo.boundingBox();
  await page.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.5);
  await page.waitForTimeout(200);
  check((await demo.locator('.command').textContent()).includes('right'), 'follow demo turns right');
  await page.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.5);
  await page.waitForTimeout(200);
  check((await demo.locator('.command').textContent()).includes('left'), 'follow demo turns left');
  await shot('follow-demo');

  await scrollTo(page, (await topOf(page, '#skills')) + 100);
  await page.locator('.lines button', { hasText: /^Flask$/ }).hover();
  await page.waitForTimeout(500);
  check((await page.locator('.lines__readout').textContent()).includes('Spherical Robot'), 'picking a skill lists where it was used');
  await shot('skill-picked');

  check((await page.locator('iframe[src*="youtube"]').count()) === 0, 'nothing from YouTube loads before the music button is pressed');
  await page.locator('.navbtn--sound').click();
  check((await page.locator('.navbtn--sound').getAttribute('aria-pressed')) === 'true', 'music button turns on');
  await page.waitForTimeout(1500);
  const player = await page.locator('.music iframe').boundingBox();
  check(player && player.width >= 200 && player.height >= 200, 'the YouTube player is visible at 200x200 or larger');
  check((await page.locator('.music__credit').textContent()).includes('Evan Filarca'), 'the music credit is shown');
  await shot('music-playing');
  await page.locator('.navbtn--sound').click();
  check((await page.locator('.music').count()) === 0, 'music button turns the player off');

  await page.getByRole('button', { name: 'Skip to end' }).click();
  await page.waitForTimeout(3200);
  await near('#contact', 'skip to end');
  await page.getByRole('button', { name: 'Copy address' }).click();
  check((await page.evaluate(() => navigator.clipboard.readText())).includes('@'), 'copy address');

  // the header must never overlap itself, at any common laptop or desktop width
  await page.goto(BASE + '/?quality=medium');
  await page.waitForTimeout(2500);
  for (const width of [1280, 1366, 1440, 1536, 1600, 1760, 1920, 2560]) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(400);
    const clash = await page.evaluate(() => {
      const parts = ['.brand', '.console', '.topbar nav'].map((s) => [s, document.querySelector(s).getBoundingClientRect()]);
      const top = parts.filter(([, r]) => r.top < 100);
      return top.flatMap(([a, ra], i) => top.slice(i + 1).filter(([, rb]) => ra.left < rb.right && rb.left < ra.right).map(([b]) => a + ' / ' + b));
    });
    check(clash.length === 0, `header overlaps at ${width}px: ${clash.join(', ')}`);
  }
  // the opening is exactly one screen tall and nothing in it is clipped, from small phones to large monitors
  for (const [width, height] of [[1280, 720], [1366, 768], [1440, 900], [1536, 864], [1867, 918], [1920, 1080], [2560, 1440], [390, 844], [375, 667], [360, 740]]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(500);
    const r = await page.evaluate(() => {
      const stage = document.querySelector('.hero__stage').getBoundingClientRect();
      const actions = document.querySelector('.hero .actions').getBoundingClientRect();
      const name = document.querySelector('.hero h1').getBoundingClientRect();
      const barTop = innerWidth < 1600 ? innerHeight - 64 : innerHeight;
      return { grew: stage.height > innerHeight + 1, hidden: actions.bottom > barTop, underHeader: name.top < 60, wrapped: actions.height > 80 };
    });
    check(!r.grew && !r.hidden && !r.underHeader && !r.wrapped, `opening does not fit one screen at ${width}x${height}: ${JSON.stringify(r)}`);
  }
  // the network map must take you to the stop you pick, from the ride and from other pages
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(BASE + '/?quality=high');
  await page.waitForTimeout(2500);
  for (const [section, id] of [['Skills', '#skills'], ['Education', '#education'], ['Contact', '#contact'], ['About', '#about'], ['Experience', '#experience'], ['Projects', '#projects']]) {
    await page.getByRole('button', { name: /network map/i }).click();
    await page.waitForTimeout(600);
    await page.locator('.netmap__line > li > button').filter({ hasText: section }).first().click();
    await page.waitForTimeout(3400);
    await near(id, `network map jumps to ${section}`);
    check((await page.$('dialog[open]')) === null, `network map closes after choosing ${section}`);
  }
  await page.goto(BASE + '/projects/spherical-robot/?quality=high');
  await page.waitForTimeout(2500);
  await page.getByRole('button', { name: /network map/i }).click();
  await page.waitForTimeout(600);
  await page.locator('.netmap__line > li > button').filter({ hasText: 'Skills' }).first().click();
  await page.waitForURL(BASE + '/#skills', { timeout: 6000 }).catch(() => check(false, 'network map from a case file goes back to the ride'));
  await page.waitForTimeout(3000);
  await near('#skills', 'network map from a case file lands on Skills');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(BASE + '/projects/?quality=high');
  await page.waitForTimeout(2000);
  check(
    await page.locator('.index li > a').first().evaluate((a) => (a.focus(), document.activeElement === a)),
    'links below the fold can take keyboard focus before they animate in',
  );
  await page.waitForTimeout(1500);
  await scrollTo(page, await topOf(page, '.sheet'));
  await page.locator('.index li', { hasText: 'Invoice Document' }).locator('a').hover();
  await page.waitForTimeout(900);
  check(await page.locator('.index__window .visual--invoice').count(), 'case index preview follows the pointer');
  await shot('case-index');

  // frame rate while riding
  await page.goto(BASE + '/?quality=high');
  await page.waitForTimeout(3000);
  const fps = await page.evaluate(
    () =>
      new Promise((done) => {
        let frames = 0;
        const t0 = performance.now();
        const tick = (t) => {
          frames++;
          scrollBy(0, 40);
          if (t - t0 < 4000) requestAnimationFrame(tick);
          else done(Math.round((frames * 1000) / (t - t0)));
        };
        requestAnimationFrame(tick);
      }),
  );
  console.log('Frames per second while scrolling at 1440x900:', fps);
  await context.close();
}

// Slow machines: the light tiers must show everything, and stepping down mid-visit must not break.
for (const quality of ['low', 'static']) {
  const { context, page, shot } = await open(`quality-${quality}`, { width: 1366, height: 768 });
  const check = (ok, what) => ok || problems.push(`${quality} tier: ${what}`);
  await page.goto(`${BASE}/?quality=${quality}`);
  await page.waitForTimeout(3000);
  await shot('opening');
  check(await page.evaluate(() => getComputedStyle(document.querySelector('.doors')).visibility === 'hidden'), 'intro should be skipped');
  await scrollTo(page, await topOf(page, '#about'));
  await shot('about');
  check(await page.$eval('#about p.lede', (el) => getComputedStyle(el).opacity === '1' && !el.style.transform), 'text should not be animated');
  await context.close();
}
{
  const { context, page, shot } = await open('quality-step-down', { width: 1366, height: 768 });
  await page.addInitScript(() => sessionStorage.setItem('kz972', '1'));
  await page.goto(BASE + '/');
  await page.waitForTimeout(3000);
  await page.evaluate(() => dispatchEvent(new CustomEvent('inferra:quality', { detail: 'low' })));
  await scrollTo(page, await topOf(page, '#experience'));
  await shot('experience');
  const hidden = await page.$$eval('[data-reveal]', (els) => els.filter((el) => getComputedStyle(el).opacity !== '1').length);
  if (hidden) problems.push(`step down left ${hidden} blocks hidden`);
  await context.close();
}

// Without JavaScript the content must still be readable.
{
  const { context, page, shot } = await open('no-js', { width: 1280, height: 800 }, { javaScriptEnabled: false });
  await page.goto(BASE + '/');
  await shot('opening');
  await context.close();
}

// Every internal link and media file must resolve.
for (const href of links) {
  if (!href.startsWith('/')) continue;
  const url = BASE + href.split('#')[0];
  const res = await fetch(url);
  if (!res.ok) problems.push(`broken link ${href} (${res.status})`);
}
for (const file of ['forward-motion-1.mp4', 'forward-motion-2.mp4', 'forward-motion-3.mp4', 'picam-opencv.png', 'picamera-view.jpg', 'rpy-updated-2.png']) {
  if (!(await fetch(`${BASE}/media/spherical/${file}`)).ok) problems.push(`missing media ${file}`);
}

server.close();
writeFileSync(`${OUT}/report.json`, JSON.stringify({ problems, links: [...links].sort() }, null, 2));
console.log(problems.length ? [...new Set(problems)].join('\n') : 'No problems found.');
console.log('External links:', [...links].filter((l) => /^(https?|mailto):/.test(l)).join(' '));
process.exitCode = problems.length ? 1 : 0;
