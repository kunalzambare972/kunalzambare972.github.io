# Reference analysis: eightythree-design.de

Captured 2026-12-01 with Playwright at 1440×900, 820×1180 and 390×844, plus the built-in browser.
Screenshots: [`screenshots/`](screenshots/). Per-frame visible text and scroll offsets: [`capture-log.json`](capture-log.json).
These captures are third-party material kept for private reference. Do not deploy or publish this folder.

## 1. The idea

The homepage is one train ride, Köln Hbf → Düsseldorf Hbf, on line "RB 83" (the studio name is Eightythree).
Scrolling drives the train. Each service is a station at a real landmark. The ride ends at the contact call to action.
The metaphor reaches every layer: loader, hero, navigation, section numbering, buttons ("Aussteigen" = get off),
telemetry, footer and even the 404 page ("this station does not exist").

## 2. Page structure

Homepage ≈ 21 600 px tall at desktop: 7 station sections, 1 800 to 3 200 px each, over one fixed full-screen WebGL canvas.
Each section alternates between **travel** (only the 3D ride, speed rising) and **dwell** (train stopped, text panel fades in).

| # | Station | Content | Panel side | Accent |
|---|---|---|---|---|
| 01 | Köln Hbf | departure board, hero | left | amber |
| 02 | Brücke | design | left | amber |
| 03 | Arena | development | left | pink |
| 04 | Stadion | AI and automation | right | ice blue |
| 05 | Benrath | SEO | left | green |
| 06 | Hafen | work | right | coral |
| 07 | D'dorf Hbf | arrival board, contact | right | amber |

## 3. Visual system

**Colour.** Background `#07080b`. Text `#eef2f4`, secondary `#d3dbe0`, muted `#8d98a1` / `#6f7a83`.
Primary accent amber `#f0c48a` with cream `#f3e3c2`. One accent per station. Hairlines are white at 12–22 % alpha.
No gradients as decoration; the only gradients are scrims that keep text readable over the canvas.

**Type.** Manrope 200 for display (≈ 84–105 px desktop, line-height 0.9, tracking −0.05 em). Manrope 300 for body
(≈ 19 px / 1.6). IBM Plex Mono 400/500/700 for all labels: 10–11 px, uppercase, tracking 0.14–0.2 em.
The contrast between huge hairline sans and tiny wide mono is the signature.
Subpages use two-tone headlines (white line, amber line).

**Shape.** Square corners everywhere except the telemetry pill. 1 px borders. No cards with shadows.

## 4. Components

- **Loader:** centred block: line and platform, percentage, route, a huge word that changes "Einfahrt." → "Abfahrt." and turns amber,
  a progress rail with a glowing dot, five station names.
- **Departure board:** bordered panel, live clock, split-flap characters, train badge, large platform number,
  scrolling "via" ticker, status with a green dot.
- **Header:** logo top-left. Top-right pill: line dot, route, km, km/h, sound toggle. Under it, boxed buttons: services (dropdown),
  references, contact (filled amber), skip journey (dashed).
- **Route bar:** fixed bottom. Seven nodes in station colours, filled gradient line up to the current position, a white tick for the train,
  numbered labels. Nodes are clickable.
- **Station panel:** `NN · PLACE · TOPIC` in accent, amber kicker, display headline, short paragraph, boxed tags, outlined button in accent.
- **Landmark callouts:** small mono labels anchored in 3D ("Kölner Dom · 157 m").
- **Arrival board:** same board, now "arrived", with a return trip row.

## 5. 3D world

Glowing wireframe line art on near-black: cathedral, truss bridge, arena arch, stadium, palace with pond reflection, harbour towers,
TV tower, terminus shed. Rails, sleepers, overhead catenary, lamp bloom sprites, distant box skyline, ground grid.
Camera sits on the track and turns toward each landmark as it arrives. Colour temperature shifts per leg.

## 6. Motion

- Scroll is the only input needed; camera position is eased, so it keeps gliding briefly after the wheel stops.
- Panels cross-fade (0.5–0.9 s, `cubic-bezier(0.22, 0.61, 0.36, 1)`) and drift a few pixels.
- Headlines on subpages reveal word by word.
- Buttons invert or fill on hover (0.4 s).
- Page change: the canvas fades out, the new page's hero canvas is already moving, text assembles.
- `prefers-reduced-motion` collapses durations.

## 7. Subpages

Shared header with numbered items `01 …`. Hero over a landmark canvas with a mini route indicator ("you are here").
Long editorial sections: big statement + side paragraph, numbered process "stops" on a rail, horizontal exhibit carousel.
Projects page: giant two-tone headline, logo marquee, then numbered "exhibits" (browser + phone mock, meta row, button)
with a sticky index rail at the left. Footer: four mono-headed columns over a hairline.

## 8. Responsive behaviour

- **Tablet:** same layout, panels move to the lower third.
- **Mobile:** nav becomes a horizontally scrollable button row, route bar keeps dots plus only the current label,
  board spans the width, panels sit at the bottom over a stronger scrim, landmarks stay in the upper half.

## 9. Requirements carried into the build

1. Fixed WebGL wireframe world with scroll-driven camera, travel/dwell rhythm and seven stations.
2. Loader, departure and arrival boards, telemetry pill, boxed nav with dropdown, skip control, clickable route bar.
3. Manrope 200 + IBM Plex Mono, near-black, one accent per station, hairlines, square corners.
4. Subpages with canvas hero, numbered exhibits, page transitions, themed 404.
5. Sound toggle (off by default). Here it plays a credited track through a visible YouTube player.
6. Mobile-specific header, route bar, panel placement and camera framing.

## 10. What is deliberately not copied

No source code, logo, landmark models, photography, client work or copy. The city, its landmarks, the palette,
type pairing, interface layouts, monogram and text are original; see [`design-direction.md`](design-direction.md).
The requirements above describe the experience to match, not the interface to duplicate.
