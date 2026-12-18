# Deployment

Vercel serves the site. Cloudflare hosts DNS for `pokhriyal.com`. GitHub Actions runs quality
gates only — **it does not deploy**.

---

## Pipeline

```
push to main ──► GitHub Actions: lint · typecheck · build · link-check   (gate)
             └─► Vercel Git integration: build + deploy to production    (deploy)

pull request ──► GitHub Actions: same gates
             └─► Vercel: preview deployment on its own URL
```

Vercel builds independently of Actions, so a red CI run does not by itself block a deploy. Treat CI
as the signal and fix red immediately.

## Scheduled job

`.github/workflows/refresh-credly.yml` runs weekly. It re-runs `npm run fetch:credly` and opens a
pull request if Credly returns anything new, so badges stay current without anyone remembering to
check. It never pushes to `main` directly.

---

## First-time setup

### 1. Vercel project

```bash
npx vercel link          # existing project: mayank-portfolio
npx vercel --prod        # deploy production from local
```

Framework preset is Next.js; build command, output directory and install command are all detected.
Node 24.x.

### 2. Environment variables

Both optional — the site builds without either.

| Variable | Scope | Purpose |
|---|---|---|
| `GITHUB_TOKEN` | Build | Raises the GitHub API limit from 60/hr to 5,000/hr. Add if builds start getting throttled. |
| `NEXT_PUBLIC_ENABLE_AI_LAB` | Build + runtime | `true` un-gates `/ai-lab`. Public — never put a secret behind a `NEXT_PUBLIC_` name. |

```bash
npx vercel env add GITHUB_TOKEN production
```

### 3. Domain

```bash
npx vercel domains add pokhriyal.com
npx vercel domains add www.pokhriyal.com
```

Vercel prints the exact records to create. Enter those in Cloudflare — see below.

---

## Cloudflare DNS

The domain uses Cloudflare nameservers (`eva.ns.cloudflare.com`, `henry.ns.cloudflare.com`).

### The one setting people get wrong

**Set the proxy status to "DNS only" — the grey cloud, not the orange one.**

Cloudflare's proxy in front of Vercel causes certificate validation failures and redirect loops,
because both platforms terminate TLS and try to manage the certificate. Vercel already provides a
global edge network and automatic TLS, so the proxy adds nothing here anyway.

If you leave it orange, the usual symptom is `ERR_TOO_MANY_REDIRECTS` or a certificate warning.

### Records

Vercel issues a **project-specific** CNAME target — not the generic `76.76.21.21` A record that
most tutorials still quote. Get the current value with:

```bash
npx vercel domains verify pokhriyal.com
```

As of 2026-08-02 it is:

| Type | Name | Value | Proxy | TTL |
|---|---|---|---|---|
| `CNAME` | `@` | `4c8871103a213709.vercel-dns-017.com` | **DNS only** | Auto |
| `CNAME` | `www` | `4c8871103a213709.vercel-dns-017.com` | **DNS only** | Auto |

A `CNAME` on the apex is normally illegal DNS, but **Cloudflare supports it via CNAME flattening**,
resolving it to A records automatically. On a registrar without flattening you would need Vercel's
A-record fallback instead.

Delete first:

- the apex `A` records
- the apex `AAAA` records — these are easy to miss and will keep serving the old origin
- the `www` record

`cname.vercel-dns.com` is Vercel's documented fallback if the project-specific target ever fails.

### SSL/TLS mode

With the proxy off, Cloudflare's SSL/TLS mode does not apply to this hostname. If you ever turn the
proxy on, it must be **Full (strict)**; anything less will loop.

### Verify

```bash
# Cloudflare flattens the apex CNAME, so expect Vercel's IPs (216.198.79.1 /
# 64.29.17.1), not Cloudflare's 172.67.x / 104.21.x
dig +short pokhriyal.com A
dig +short www.pokhriyal.com
curl -sI https://pokhriyal.com | head -20     # expect HTTP/2 200 and an x-vercel-id header
```

Propagation is usually minutes on Cloudflare. Vercel issues the certificate automatically once the
records resolve.

---

## Retiring GitHub Pages

The site was previously served by GitHub Pages from `main` at `/`, with a `CNAME` file claiming
`pokhriyal.com`.

That `CNAME` file has been removed, because a repository `CNAME` tells Pages to claim the domain and
two services claiming one hostname is a bad state to be in.

**Disable Pages in the repository settings** — Settings → Pages → set Source to *None*. This is not
optional cleanup; leaving it enabled means GitHub keeps asserting ownership of the domain.

### Order matters — deploy before you push

`index.html` now lives in `legacy/`, so pushing `main` while Pages still serves the domain would
give a 404 until DNS moved. Avoid that entirely by deploying to Vercel **from local** first:

1. `npx vercel --prod` — production is live on its `.vercel.app` URL. Pages still serves the domain,
   unchanged.
2. Update the Cloudflare records. The domain now points at Vercel.
3. Push to `main`. Pages is already irrelevant, so its 404 is never visible.
4. Disable Pages in repository settings.

Done in that order there is no gap at all.

---

## Rollback

**Instant, no rebuild** — Vercel dashboard → Deployments → pick the last good one → Promote to
Production. Or:

```bash
npx vercel rollback
```

**Via git** — revert the offending commit and push; Vercel rebuilds. Slower, but keeps `main`
honest.

Every production deployment keeps a permanent URL, so nothing is ever truly lost.

---

## Build characteristics

- ~10 routes, all statically prerendered
- Clean build ≈ 2s compile, well under a minute end to end
- One outbound request during build: the GitHub repos API
- `/` and `/projects` carry `revalidate = 86400`, so stats refresh daily without a redeploy

## If a build fails

| Symptom | Cause | Fix |
|---|---|---|
| Projects render but stats are missing | GitHub rate limit hit | Expected degradation, not a failure. Add `GITHUB_TOKEN`. |
| `Type error` in CI but not locally | Stale local `.next` | `rm -rf .next && npm run build` |
| OG image build error about `display: flex` | Satori needs one child per element | Interpolating two values makes three text nodes — use a single template string |
| A colour renders near-black unexpectedly | Token named after a font-size key | See the warning in `app/globals.css` |
