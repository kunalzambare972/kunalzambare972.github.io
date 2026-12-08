# Design direction: Inferra, Line KZ 972

**Concept.** A night ride through **Inferra**, an invented city, seen from a train that behaves like a vision system:
every landmark is picked out by a detection box as it comes into frame. Scrolling drives the train; each portfolio
section is a station. Nothing in the city refers to a real place, building or transit network.

## The city

| # | Station | Invented landmark | Section | Accent |
|---|---|---|---|---|
| 01 | Origin Halo | terminal inside three tilted rings | Opening | ember `#ff6b45` |
| 02 | Helix Span | double-helix tube bridge with floating prisms | About | amber `#ffb52e` |
| 03 | Stack Foundry | cantilevered block towers, one per project | Selected projects | lime `#d2ee5a` |
| 04 | Orbit Works | lattice dome, dish masts, a rolling sphere robot | Experience | aqua `#55e0c4` |
| 05 | Switch Gardens | signal trees joined into a node network | Skills | sky `#6fc3ff` |
| 06 | Archive Spire | twisting stepped spire with halo discs | Education | orchid `#ff92bd` |
| 07 | Beacon Reach | parabolic vault station and light beacon | Contact | ember `#ff6b45` |

Around them: two rail tracks with sleepers and overhead lines, elevated roads with moving lights, a seeded skyline of
invented building types, lamps, stars and a planetary ring in the sky.

## Where the interface departs from the reference

| Reference | Here |
|---|---|
| Warm near-black, single amber | Deep petrol-black `#061112`, bone text `#efe9dc`, ember primary |
| Manrope + IBM Plex Mono | Outfit (hairline display) + Instrument Serif italic accents + Martian Mono labels |
| Telemetry pill and boxed nav row | Slim top bar plus a full-screen **network map** with project branch lines |
| Horizontal route bar along the bottom | Vertical line diagram on the right edge (compact bar on phones) |
| Departure board panel | Hero with oversized name and a one-line flip display |
| Label + headline panels | Platform-sign plates with ticket-notched buttons |
| Fade loader | Counter loader that opens like train doors; the same doors are the page transition |
| 3D callout text | Detection boxes with class labels |

## Credit

The site closes with "Design inspired by Almir Hrnic · Eightythree Design, Cologne", linked to the studio's website.

## Content rules

The resume is the source of truth, including the current role: Project Research Engineer, FedEx ALFA, IIT Bombay (Mar 2026 – Present).
Location is Kunal's real one (Mumbai); the city is not. No availability claim, no certifications (none listed),
no phone number. Footage and plots come from Kunal's own `spherical_bot` repository; every other visual is
labelled as an illustration.

## Stack

Next.js (static export), React, TypeScript, Tailwind, Three.js, GSAP (ScrollTrigger, SplitText), Lenis.
Skipped: React Three Fiber, Framer Motion, an icon library; nothing here needs them.
