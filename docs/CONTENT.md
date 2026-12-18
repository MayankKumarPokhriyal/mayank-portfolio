# Content

Everything the site says lives in `content/`. Nothing is hardcoded in a page component.

---

## The rule

**Nothing goes on this site that cannot be verified.**

Every claim must trace to one of exactly three sources:

1. `public/Mayank_Resume.pdf`
2. A real GitHub repository
3. A credential with a **working verification URL**

This is not pedantry. The previous version of this site claimed a university Mayank never attended
(Stevens, when the resume, course repositories and local documents all say Yeshiva), an IEEE paper,
a hackathon win, and two projects that existed in none of the 93 repositories. A recruiter who
checks one of those and finds it false stops believing the rest of the page.

`content/` exists to make that failure mode structurally hard to repeat. If you are about to add
something you cannot link to, don't.

---

## Files

| File | Holds | Editable? |
|---|---|---|
| `profile.ts` | Bio, stats, experience, education, skills, socials, site metadata | Yes |
| `projects.ts` | The 12-project allowlist | Yes |
| `certifications.json` | Credly badges | **No — generated** |
| `certifications-extra.ts` | Credentials from non-Credly issuers | Yes |
| `resources.ts` | `/learn` page links and notes | Yes |

---

## Adding a project

Append to `content/projects.ts`. `repo` must match the GitHub repository name exactly.

```ts
{
  repo: 'my-new-repo',            // must match GitHub exactly
  title: 'Human-readable title',
  blurb: 'One line. Shown on cards and as the 3D node label.',
  detail: 'Two or three sentences. What it does and why it was interesting.',
  domain: 'Agentic & RAG',        // see the Domain union type
  stack: ['FastAPI', 'FAISS'],
  featured: true,                 // true → appears in the landing constellation
  metric: { value: '94%', label: 'test accuracy' },  // omit unless the number is real
  onResume: false,
}
```

Stars, language and last-pushed are merged in automatically at build time — **never hardcode them.**

Featured projects also become nodes in the landing-page constellation, so adding one changes the 3D
scene. Six or seven is the comfortable ceiling before the cluster gets busy.

## Adding a certification

**Credly badges:** run `npm run fetch:credly` and commit the result. Do not hand-edit
`certifications.json`; the script overwrites it wholesale.

**Any other issuer:** add to `content/certifications-extra.ts`.

```ts
{
  id: 'issuer-<credential-id>',
  name: 'Certificate name',
  issuer: 'Anthropic',
  authorizedBy: null,             // e.g. 'IBM' when issued via a partner
  level: null,
  issuedAt: '2026-07-23',         // YYYY-MM-DD; use -01 if only the month is known
  year: 2026,
  imageUrl: '/issuers/anthropic.jpg',   // self-hosted, or null for a typographic mark
  verifyUrl: 'https://verify.skilljar.com/c/xxxx',   // must actually resolve
  skills: ['Claude Code'],
  category: 'AI & Data Science',
}
```

Two things to get right:

**Verify the URL before committing.** `curl -sL -o /dev/null -w '%{http_code}' <url>`. If it does
not resolve, the credential does not go on the page. If it sits behind a bot check and you cannot
confirm it programmatically, say so in a comment rather than implying it was verified.

**Self-host issuer artwork.** Never hotlink LinkedIn's CDN. Those URLs carry a signed expiry — the
Anthropic logo link was valid for 17 days — and a hotlinked badge breaks silently weeks later.
Download it to `public/issuers/` and commit it.

If `verifyUrl` points at a host `verifierName()` in `components/dom/CertificationsGrid.tsx` does not
know, the card says "Verify on the issuer". Add the host there for a proper label.

## Adding a learning resource

Append to the relevant group in `content/resources.ts`. The `note` field is the entire point of the
page — say **when the resource is worth someone's time**, not what it is. Anyone can find a link
list; the judgement is the value.

## Changing the résumé

Replace `public/Mayank_Resume.pdf`, then reconcile `content/profile.ts` against it. The stat strip
on the hero and the timeline both read from `profile.ts`, not from the PDF.

## Changing the headshot

Replace `public/profile.jpeg`. It is used untouched in a framed, 3D-tilting card at its native
aspect ratio, uncropped.

`public/profile-cutout.png` is a background-removed version produced by
`python3 scripts/cutout-portrait.py`. It is **not currently used by any component** — it is kept
because it took real work to produce and may be wanted again. Regenerate it if the source photo
changes; the script's docstring explains the matting approach and why CSS-only treatments failed.

---

## Where the counts come from

Do not write a certification or project count by hand anywhere. They are derived:

- `certificationCount` from `lib/certifications.ts`
- `projects.length` / `featuredProjects` from `content/projects.ts`

The hero stat strip in `profile.ts` is the one place a count is typed manually — keep it in step, or
better, derive it if it drifts again.
