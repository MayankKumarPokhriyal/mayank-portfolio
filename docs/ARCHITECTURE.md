# Architecture

How the site is put together, and why. Read this before changing anything structural.

---

## The one rule everything else follows

**The DOM is the site. The 3D is decoration.**

The landing page renders a persistent WebGL scene, but that canvas is `position: fixed`,
`pointer-events: none`, and `aria-hidden="true"`. It carries no information the DOM does not
already state in plain HTML.

This is what makes an immersive landing page safe for the audiences the site has to serve at once:

| Audience | What they need | How the rule serves them |
|---|---|---|
| Recruiter, 40 seconds | Facts, fast | Text is real HTML, above the canvas, scannable |
| Junior engineer | Guidance | `/learn` is a plain document, no JS required |
| Screen reader / no-JS | Everything | Canvas is invisible to them; nothing is lost |
| Mayank, daily | Something he likes | The scene is there when the hardware allows |

**Consequence:** never move content into the canvas. If a fact only exists in WebGL, it does not
exist for a third of the people who need it.

---

## Rendering model

Every route is **statically prerendered**. There is no server-side rendering per request and no
client-side data fetching on first paint.

```
Build time ──► GitHub API (one request, all repos)  ──► merged into curated project list
           ──► content/*.ts, content/*.json         ──► inlined into the HTML
           ──► next/font downloads + self-hosts type ──► no runtime Google request

Runtime    ──► static HTML from Vercel's edge
           ──► canvas bundle imported after first paint, only on /
```

`/` and `/projects` set `export const revalidate = 86_400`, so GitHub stars and last-pushed dates
refresh daily without hitting the API per visitor.

---

## Directory map

```
app/                      Routes. All statically prerendered.
├── layout.tsx            Fonts, metadata, JSON-LD Person schema, skip link
├── page.tsx              The journey — five acts over one continuous scene
├── projects/             12 curated projects, live GitHub stats
├── certifications/       34 credentials, each independently verifiable
├── learn/                Ordered path to becoming an AI engineer
├── ai-lab/               Designed, feature-flagged off
├── opengraph-image.tsx   Generated social card
├── icon.tsx              Generated favicon
├── sitemap.ts robots.ts  Generated, not static files
└── globals.css           Tailwind v4 theme + design tokens

components/
├── canvas/               Everything WebGL. Imported only by the landing page.
│   ├── SceneRoot.tsx     Fixed canvas, device tier gate, readability scrim
│   ├── Journey.tsx       The five acts and the camera rig
│   ├── world.ts          Scene geometry + deterministic PRNG
│   └── useJourneyScroll.ts  ScrollTrigger → shared progress ref
└── dom/                  All real content. Works with JavaScript disabled.

content/                  Single source of truth for every claim the site makes
lib/                      Data access, device tiering, utilities
scripts/                  One-off and scheduled asset/data generation
docs/                     This directory
legacy/                   The previous single-file site, kept for reference
```

---

## The scroll journey

The five acts are **not five scenes**. They are five stations inside one continuous volume that the
camera flies down the −Z axis of. That keeps the camera path a single scalar and removes any
loading seam between sections.

```
z =  +8   ── Act 1  Emergence      neural particle field
z =  −58  ── Act 2  Canyon         career timeline as extruded walls
z =  −112 ── Act 3  Core           icosahedral "model"
z =  −162 ── Act 4  Constellation  one node per featured project
z =  −206 ── Act 5  Vault          credential wall
```

Camera position is simply `START_Z - scrollProgress * DEPTH`. Station coordinates live in
`components/canvas/world.ts` and must stay in step with the DOM section order in `app/page.tsx`.

### Scroll state

GSAP ScrollTrigger writes page progress into a **ref**, not React state — the camera reads it every
frame, and routing 60 updates a second through `setState` would re-render the tree continuously for
no benefit. The camera rig owns its own eased value locally, so the shared object stays read-only
for everyone but ScrollTrigger.

### Determinism

`world.ts` uses a seeded `mulberry32` PRNG rather than `Math.random()`, so the field is identical on
every build and between server and client. Do not introduce `Math.random()` here.

---

## Performance gating

The 3D scene is the main risk to Core Web Vitals, so it is gated in four independent ways. All live
in `lib/perf.ts` and `components/dom/SceneMount.tsx`.

1. **Deferred import** — the canvas bundle is `dynamic(..., { ssr: false })` behind
   `requestIdleCallback`, so LCP is hero content, never WebGL.
2. **Device tier** — `hardwareConcurrency`, `deviceMemory` and pointer type resolve to `high`,
   `low` or `off`. Low tier drops particles 4000 → 800, caps DPR at 1, disables antialiasing.
   Touch devices are forced to `low` even when they report strong specs, because sustained WebGL is
   a thermal and battery problem, not only a framerate one.
3. **`prefers-reduced-motion`** — the canvas does not mount at all.
4. **Lite mode** — the `3D`/`2D` toggle in the nav, persisted to `localStorage`.

Browser-only values are read through `useSyncExternalStore` (`lib/useClientValue.ts`) rather than
`useState` + `useEffect`, which avoids a cascading render on every mount and satisfies the React
Compiler lint rules.

**Current measurements** (Lighthouse desktop, production build): performance, accessibility, best
practices and SEO all 100. LCP 0.6s, CLS 0, TBT 0ms.

---

## Data flow

### Projects

The GitHub account holds 93 repositories, of which roughly 78 are dated coursework, forks and
GitHub-skills tutorials. `content/projects.ts` is therefore an **explicit allowlist** of 12, keyed
by repo name. `lib/github.ts` merges live stats in at build time.

That merge makes **one** request for all repositories rather than one per project: unauthenticated
GitHub allows 60 requests/hour per IP, and a per-project fan-out would exhaust it in a single build.
Every failure path returns the curated data unchanged — the page must never break because GitHub is
slow.

### Certifications

Two sources, merged by `lib/certifications.ts`:

- `content/certifications.json` — **generated** by `npm run fetch:credly`, never hand-edited
- `content/certifications-extra.ts` — hand-maintained credentials from other issuers

They are merged in one place so the landing page and the certifications page can never disagree on
the count.

---

## Styling

Tailwind v4 with tokens declared in `@theme` in `app/globals.css`. Colours are OKLCH so the accent
stays perceptually even across lightness steps.

**A trap worth knowing:** Tailwind resolves `text-*` against *both* the colour and font-size
namespaces. A colour named `base` silently hijacks the `text-base` size utility — this actually
happened during the build and rendered a heading in near-black. No colour may be named `base`,
`xs`, `sm`, `lg` or any other font-size key. The warning is repeated in `globals.css`.

---

## Accessibility

Not a checklist item — several structural decisions exist for it:

- Canvas is `aria-hidden` and carries no information
- Skip link is the first focusable element
- Filter controls use real `<button>`s with `aria-pressed`, and result counts are announced via
  `aria-live`
- The nav logo has **no** `aria-label`, deliberately: an accessible name that does not contain the
  visible text breaks voice control, where users say what they can see
- Mobile menu closes from the click that navigates, not from a pathname effect
- All text meets WCAG AA against its background; the certifications filter counts were de-dimmed
  specifically because stacked opacity dropped them to 2.95:1

---

## Related documents

- [CONTENT.md](CONTENT.md) — how to change anything the site says
- [DEPLOYMENT.md](DEPLOYMENT.md) — Vercel, DNS, rollback
- [ENDPOINTS.md](ENDPOINTS.md) — planned API surface for the AI Lab
