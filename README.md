# Kunal Zambare: Line KZ 972

A portfolio that is a night train ride through **Inferra**, an invented city. Scrolling drives the train; each section is a station.

## Run it

Requires Node.js 22.18 or newer.

```powershell
npm install
```

```powershell
npm run dev
```

Then open http://localhost:3000.

## Check it

```powershell
npm run typecheck
```

```powershell
npm test
```

```powershell
npm run build
```

`npm run screenshots` (after a build) serves `out/`, rides every page in your installed Chrome at desktop, tablet and phone sizes,
saves images to `screenshots/`, exercises the interactions and fails on console errors, broken internal links,
sideways scrolling or a failed interaction. For Edge: set `BROWSER_CHANNEL=msedge`. It takes several minutes.

`npm run preview` serves the built site at http://localhost:4173.

## Publish it

### GitHub Pages (free, set up already)

[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) tests, builds and publishes the site on every push to `main`.

1. On GitHub, create an empty **public** repository named `kunalzambare972.github.io` (no README, licence or .gitignore).
2. In that repository: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. From this folder, run these one at a time:

```powershell
git init -b main
```

```powershell
git add .
```

```powershell
git commit -m "Portfolio: Line KZ 972"
```

```powershell
git remote add origin https://github.com/kunalzambare972/kunalzambare972.github.io.git
```

```powershell
git push -u origin main
```

4. Watch the run under the repository's **Actions** tab. When it finishes, the site is at https://kunalzambare972.github.io.

If the first run fails with "Get Pages site failed", step 2 was missed: set the source, then choose **Re-run all jobs**.
To use your own domain, add it under **Settings → Pages** and re-run the workflow.

### Vercel (alternative, no configuration)

Push the same files to any GitHub repository and import it at vercel.com. The site address is picked up automatically;
set `NEXT_PUBLIC_SITE_URL` in the project settings if you add a custom domain.

### Any other host

Run `npm run build` and upload the contents of `out/`. Set `NEXT_PUBLIC_SITE_URL` (for example `https://your-domain.com`)
first, so link previews, the sitemap and canonical links use the real address.

### Good to know

- The site must be served from a domain root, not a sub-folder. The workflow stops with a message otherwise.
- Screenshots and the captures of the reference site are listed in `.gitignore`. The captures show another studio's website,
  so do not publish them.
- `postbuild` runs [`scripts/fix-export.mjs`](scripts/fix-export.mjs), which repairs route prefetch filenames that Next.js writes
  differently on Windows.

## Edit the content

All text about you is in [`src/content.ts`](src/content.ts): profile, stations, about, projects, experience, skills, education.
Skills "used in" links are derived from each project's and role's `stack` list.

To add a real project photo or video, put it in `public/media/<project>/` and add it to that project's `media` array.
It appears in the case file under "From the workshop". To replace an illustration, edit [`src/components/Visuals.tsx`](src/components/Visuals.tsx).

## Layout of the code

| Path | What it holds |
|---|---|
| `src/content.ts` | The single source of copy |
| `src/app/` | Routes, metadata, design tokens and styles (`globals.css`) |
| `src/components/Shell.tsx` | Header, line diagram, next-stop console, network map, train doors |
| `src/components/Motion.tsx` | Scroll to train position, headline and block reveals |
| `src/components/Visuals.tsx` | Project visuals: three illustrations and the real robot footage |
| `src/world/city.ts` | Procedural city: seven landmarks, railway, roads, skyline, sky |
| `src/world/scene.ts` | Camera, bloom, detection boxes, telemetry |
| `src/lib/` | Scroll mapping and graphics tiers (both tested), smooth-scroll helper |
| `design-reference/` | Reference analysis and design direction |

## Design and implementation notes

**Direction.** The reference is a scroll-driven railway journey with hairline display type, tiny mono labels and glowing wireframe
architecture on near-black. This site keeps that experience and gives it its own world: the fictional city, a teal-black and ember
palette, Outfit with Instrument Serif italics and Martian Mono, a vertical line diagram, a network map, ticket-shaped buttons,
sliding train doors for loading and page changes, and detection boxes that frame landmarks the way a vision system would.
Details: [`design-reference/design-direction.md`](design-reference/design-direction.md).

**One canvas.** The city is rendered once, behind every page. Pages only say where the train should be. The scene is loaded after
first paint, and the content is static HTML that reads without it.

**Scroll model.** Each section is a stop. [`src/lib/journey.ts`](src/lib/journey.ts) turns scroll position into a position on the
line: the train creeps while a section is on screen and accelerates through the gaps between sections.

**Adapting to devices.** On phones the line diagram becomes a bottom bar, landmarks move above the text, the field of view widens
and glow is switched off. With reduced motion there is no smooth scrolling, intro or ambient animation. Without WebGL a static
backdrop is shown.

## Slow and low-memory machines

The site picks a graphics tier from the device's memory, processor cores and data-saver setting, then steps down (never up)
if frames keep arriving late. The choice lasts for the browser session. Logic: [`src/lib/quality.ts`](src/lib/quality.ts).

| Tier | Picked for | What changes |
|---|---|---|
| `high` | desktops with more than 4 GB and 4 cores | glow, smooth scrolling, all animation |
| `medium` | phones, tablets, 4 GB or 4 cores | no glow, lower resolution |
| `low` | 2 GB, 2 cores or data saver | 30 fps city, native scrolling, no intro or text animation, no video autoplay |
| `static` | no usable GPU, or still too slow on `low` | one still frame of the city per station |

On every tier the city stops drawing while solid content covers it, idles at a reduced rate when nothing moves, and
off-screen graphics pause. Machines with 4 GB or 4 cores or fewer also skip the opening animation.

Add `?quality=low` (or `high`, `medium`, `static`) to the address to try a tier.

Measured on one Intel integrated-graphics laptop in Chrome at 1366×768, with processor throttling and faked memory and
core counts standing in for weak hardware. Average frames per second while scrolling the whole line:

| Profile | Before tiers | After |
|---|---|---|
| The laptop itself | 101 | 119 |
| 4 GB, 4 cores, processor 4× slower | 17 | 61 |
| 2 GB, 2 cores, processor 6× slower | 15 | 55 |
| Phone size, processor 4× slower | 77 | 120 |
| No GPU (software rendering), 4× slower | 7 | 75 |

These are simulations, not tests on physical low-end devices.

## Credit

Design inspired by [Almir Hrnic · Eightythree Design, Cologne](https://www.eightythree-design.de/). The same credit appears at the
end of the site; its text lives in `inspiration` in [`src/content.ts`](src/content.ts). All code, geometry and copy here are original.

## Honesty about the visuals

- Spherical Robot footage, camera frames and the IMU plot come from
  [kunalzambare972/spherical_bot](https://github.com/kunalzambare972/spherical_bot) (MIT).
- The inspection, invoice and follow-me graphics are illustrations and are labelled as such. The invoice values are placeholders.
- Inferra is fictional. The route distance and speed read-outs are decorative.
