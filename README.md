# Basil Showcase

A marketing showcase site for Basil Alshukaili. Programming, AI, and automation as a service.

Live composition:
- Hero with a ray-marched SDF liquid-metal shader and kinetic Fraunces typography
- A live, looping automation demo (email → parse → price → quote → send)
- Three interactive 3D scenes for the capability pillars
- Cinematic 3D scroll-flythrough of six case studies (desktop)
- Pinned horizontal-scroll process narrative
- 3D constellation graph for the tech stack
- Editorial contact + closer footer

## Run

```bash
cd site
npm install
npm run dev          # http://localhost:5173
```

Build a static bundle:

```bash
npm run build        # outputs to ./dist
npm run preview      # serves dist locally on :4173
```

Typecheck only:

```bash
npm run typecheck
```

## Deploy

Static SPA. Output of `npm run build` (the `dist/` folder) drops onto:
- Vercel — `npm i -g vercel && vercel`
- Netlify — drag `dist/` into the Netlify UI, or `netlify deploy --prod --dir=dist`
- Cloudflare Pages — point at the repo, build command `npm run build`, output `dist`
- Any static host (S3 + CloudFront, GitHub Pages, etc.)

No server, no env vars, no databases. The site is fully static.

## Stack

| Layer        | Tech                                                    |
|--------------|---------------------------------------------------------|
| Build        | Vite 5 + TypeScript                                     |
| UI           | React 18                                                |
| 3D / WebGL   | three.js + @react-three/fiber + @react-three/drei + postprocessing |
| Shaders      | GLSL via vite-plugin-glsl                               |
| Smooth scroll | Lenis                                                  |
| Animation    | GSAP + ScrollTrigger + Framer Motion                    |
| Type splitting | split-type                                            |
| Styling      | Tailwind v3 + custom design tokens                      |

Bundle (gzipped): ~452 KB total. three.js + R3F is the dominant cost (~322 KB gzipped) — the floor for any 3D site.

## Project layout

```
site/
├── src/
│   ├── main.tsx          # Lenis + GSAP boot, mount React
│   ├── App.tsx           # Section ordering
│   ├── styles/           # tokens.css + global.css
│   ├── lib/              # gsap, scroll, reveal, breakpoints
│   ├── content/          # all copy + case studies (edit here)
│   ├── components/
│   │   ├── layout/       # Nav, Footer, ScrollProgress
│   │   ├── ui/           # Cursor, Button, KineticHeadline, demo widgets
│   │   └── sections/     # Hero, LiveDemo, Capabilities, Work, Process, Stack, Contact
│   └── scenes/           # WebGL — HeroScene (SDF), CapabilityScene, WorkScene, StackConstellation
└── scripts/screenshot.mjs # Playwright headless screenshots at 3 breakpoints
```

## Editing content

All copy lives in `src/content/`:
- `copy.ts` — brand, nav, hero, manifesto, process, contact, footer
- `capabilities.ts` — three capability pillars
- `work.ts` — six case studies (codename, outcome, metric, stack, tags)
- `stack.ts` — categorized chip cloud
- `demo.ts` — live automation demo step labels + durations

Editing copy doesn't require touching components — they read from the content files.

## Visual QA

```bash
node scripts/screenshot.mjs
```

Generates 24 PNGs in `screenshots/` (3 viewports × 8 sections). Catches runtime errors via Playwright's `pageerror` listener.

## Performance notes

- Hero SDF Canvas is a single full-screen quad — fragment shader does all the work.
- Each Capabilities card has its own R3F Canvas, paused via IntersectionObserver when off-screen.
- Work cinematic Canvas only mounts on `lg+` AND when `prefers-reduced-motion: reduce` is false; the mobile/reduced-motion fallback is a static editorial list.
- Stack constellation Canvas pauses (`frameloop="never"`) when off-screen.
- Mobile: lower DPR caps, simpler scenes, reduced particle counts where applicable.

## Known cosmetic note

The pinned Process section captures a transition artifact in static screenshots when the page is anchor-scrolled to its top — pre-pin header and panel content briefly co-render at the section boundary. During real user scroll (smooth-scrolled by Lenis) the transition is fluid; the artifact is invisible.

## Credits

Designed and engineered for Basil Alshukaili.

Powered by Basil.
