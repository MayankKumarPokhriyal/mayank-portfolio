# pokhriyal.com

Personal site of **Mayank Kumar Pokhriyal** — AI Engineer (Agentic AI · RAG · LLM systems).

A scroll-driven 3D journey rendered over an accessible, text-first DOM. Four content pages plus a
scaffolded AI Lab.

**Live:** https://pokhriyal.com

---

## Stack

| | |
|---|---|
| Framework | Next.js 16 (App Router) · React 19 |
| Styling | Tailwind CSS v4 · OKLCH design tokens |
| 3D | react-three-fiber v9 · three.js |
| Motion | GSAP (ScrollTrigger, SplitText) · Motion |
| Type | Space Grotesk + JetBrains Mono, self-hosted via `next/font` |
| Hosting | Vercel |

## Local development

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # production build
npm run fetch:credly # refresh certifications from Credly
npm run lint         # eslint, incl. React Compiler rules
npx tsc --noEmit     # typecheck
```

Node 20.9+ required.

### Environment variables

Both are optional — the site builds and runs without either.

| Variable | Purpose |
|---|---|
| `GITHUB_TOKEN` | Raises the GitHub API rate limit from 60/hr to 5,000/hr. Only needed if builds start getting throttled. |
| `NEXT_PUBLIC_ENABLE_AI_LAB` | Set to `true` to un-gate the AI Lab once it is live. |

---

## Documentation

| Document | Contents |
|---|---|
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | How it is built and why — rendering model, the scroll journey, performance gating |
| [docs/CONTENT.md](docs/CONTENT.md) | How to change anything the site says, and the verifiability rule |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | Vercel, Cloudflare DNS, rollback |
| [docs/ENDPOINTS.md](docs/ENDPOINTS.md) | Planned API surface for the AI Lab — **not yet implemented** |

## Architecture

```
app/                    Routes. Every page is statically prerendered.
├── page.tsx            The journey — five acts, one continuous scene
├── projects/           Curated work, live GitHub stats
├── certifications/     34 credentials, each independently verifiable
├── learn/              Free path to becoming an AI engineer
└── ai-lab/             Designed, feature-flagged off

components/
├── canvas/             Everything WebGL. Loaded only on the landing page.
│   ├── SceneRoot.tsx        Fixed canvas + readability scrim
│   ├── Journey.tsx          The five acts and camera rig
│   ├── world.ts             Scene geometry and the deterministic PRNG
│   └── useJourneyScroll.ts  ScrollTrigger → shared progress ref
└── dom/                All real content. Works with JavaScript disabled.

content/                Single source of truth for everything the site claims
├── profile.ts          Bio, experience, education, skills
├── projects.ts         The 12-project allowlist
├── certifications.json GENERATED from Credly — do not hand-edit
├── certifications-extra.ts  Hand-maintained non-Credly credentials
└── resources.ts        Learn-page links

lib/
├── certifications.ts   Merges Credly + hand-maintained credentials
├── github.ts           Build-time repo stats, one request for all repos
├── perf.ts             Device tiering for the 3D scene
└── ai/types.ts         The seam for the future assistant
```

### Two rules worth knowing

**1. The DOM is the site; the 3D is decoration.**
The canvas is `position: fixed`, `pointer-events: none`, and `aria-hidden`. It carries no
information the DOM does not already state. Disable JavaScript and every page still reads
completely — that is deliberate, and it is what makes an immersive landing page safe for a
recruiter skimming for facts.

**2. Nothing is claimed that cannot be verified.**
Everything in `content/profile.ts` traces to `public/Mayank_Resume.pdf`. Every project maps to a
real repository. Every certification links to a working verification URL. The previous version of
this site listed a university, projects and awards that could not be verified — `content/` exists
to make that failure mode impossible to repeat.

---

## Common tasks

**Add a project** — append to `content/projects.ts` with a `repo` matching the GitHub repo name.
Stars, language and last-pushed are merged in automatically at build time. Set `featured: true` to
put it in the landing-page constellation.

**Add a learning resource** — append to the relevant group in `content/resources.ts`. The `note`
field is the point of the page: say when the resource is worth someone's time, not what it is.

**Regenerate the headshot cutout** — `python3 scripts/cutout-portrait.py`. Only needed if
`public/profile.jpeg` is replaced. It removes the studio backdrop so the portrait can stand on the
dark page without a frame; the script's docstring explains why the CSS-only approaches fail.

**Refresh certifications** — `npm run fetch:credly`. Credly's badge page is client-rendered, so the
script requests the same URL with `Accept: application/json`; no auth needed. Commit the result.
That script *overwrites* `certifications.json`, so credentials from other issuers (Cognitive Class,
Udemy) live in `content/certifications-extra.ts` and are merged at render time by
`lib/certifications.ts`. Both pages read the merged list, so counts cannot drift.

**Change the colour system** — `app/globals.css`. Note the warning in that file: no colour may be
named `base`, `xs`, `sm` or `lg`, because Tailwind resolves `text-*` against both the colour and
font-size namespaces, and a colour called `base` silently hijacks `text-base`.

---

## Performance & accessibility

The 3D scene is the main risk to both, so it is gated:

- **Device tiering** (`lib/perf.ts`) — particle count drops 4000 → 800, DPR caps at 1, and
  antialiasing turns off on low-core, low-memory or touch devices.
- **`prefers-reduced-motion`** — the canvas does not mount at all.
- **Lite mode** — the `3D`/`2D` toggle in the nav turns the scene off permanently, stored in
  `localStorage`.
- The canvas is dynamically imported behind `requestIdleCallback`, so LCP is hero text, never WebGL.
- Skip link, visible focus rings, semantic landmarks, keyboard-operable filters with `aria-pressed`
  and `aria-live` result counts.

---

## CI/CD

GitHub Actions runs quality gates only — lint, typecheck, build, a no-JavaScript content check, and
an outbound link check. It holds no deploy credentials; **Vercel deploys through its own Git
integration.** A weekly scheduled job re-syncs Credly and opens a PR if anything changed.

## Deployment

Vercel, building from `main`. See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for the Cloudflare DNS
records and the GitHub Pages retirement steps.

`legacy/index.html` is the previous single-file site, kept for reference.
