# Endpoints — planned API surface

**Status: none of this is implemented.** The site is currently 100% statically prerendered with no
server routes. This document reserves the shape of the API so that adding it later is an
implementation task rather than a redesign.

The typed seam already exists at `lib/ai/types.ts`, and `/ai-lab` is built and gated behind
`NEXT_PUBLIC_ENABLE_AI_LAB`.

---

## Design constraints

Any endpoint added here must respect four things that already hold:

1. **Static-first.** Adding a route must not make any *page* dynamic. Pages stay prerendered;
   endpoints are separate. If an endpoint would force a page to render per-request, redesign it.
2. **Grounded, never generative about facts.** Anything answering questions about Mayank reads from
   `content/`. The assistant must be able to say *"that isn't in my profile"* rather than invent an
   employer or a date. This is the same constraint the `mayank-agentic-ai-profile` repo already
   enforces, and it is the entire reason the site is trustworthy.
3. **No secrets in the client.** `NEXT_PUBLIC_*` is readable by anyone. Model keys, if ever used,
   live server-side only.
4. **Degrade to nothing.** Every endpoint is an enhancement. If it 500s, the site is unchanged.

---

## Proposed routes

### `GET /api/profile`

Structured, machine-readable version of `content/profile.ts`.

```jsonc
{
  "name": "Mayank Kumar Pokhriyal",
  "role": "AI Engineer",
  "location": "Jersey City, NJ",
  "summary": "...",
  "experience": [ { "company": "...", "title": "...", "start": "...", "end": "...", "bullets": [] } ],
  "education": [ ... ],
  "skills": { "AI & LLMs": [ ... ] },
  "updatedAt": "2026-08-02"
}
```

- **Effort: trivial.** Serialise existing content. No new data.
- **Why it is worth having:** it becomes the grounding store for `/api/chat`, and a public JSON
  profile is a quietly appropriate thing for an AI engineer to expose.
- Cache: `s-maxage=86400`, immutable between builds.

### `GET /api/projects` · `GET /api/certifications`

Same idea for the other two content sets. `/api/certifications` returns the merged Credly +
non-Credly list from `lib/certifications.ts`, each with its `verifyUrl`.

- **Effort: trivial.**
- Useful for the assistant, and for anything else that wants the data without scraping HTML.

### `POST /api/chat`

Streaming, grounded question answering about Mayank's background.

```jsonc
// request
{ "message": "Has he deployed models to production?", "history": [ { "role": "user", "content": "..." } ] }

// response: text/event-stream
// data: {"delta":"Yes — at Kyndryl he "}
// data: {"delta":"built FastAPI inference services"}
// data: {"groundedIn":["experience.kyndryl.bullets[1]"]}
// data: [DONE]
```

- **Effort: moderate.** Needs a model, a retrieval step over `content/`, and streaming.
- **Two possible backends**, and they are not exclusive:
  - **In-browser (WebLLM/WebGPU)** — no server route at all, no key, nothing leaves the device.
    This is the current plan on `/ai-lab`. Costs a model download on first use.
  - **Server route** — an Anthropic call behind this endpoint. Faster first response, but needs a
    key, rate limiting and abuse handling.
- **Must** return a refusal rather than a guess when the profile has no answer. Include
  `groundedIn` so the UI can cite which fields produced the answer.
- Rate limit before this ships publicly.

### `POST /api/lead`

Capture recruiter intent, mirroring what `mayank-agentic-ai-profile` does with Google Sheets.

```jsonc
{ "name": "...", "company": "...", "email": "...", "context": "conversation excerpt" }
```

- **Effort: small**, but it takes personal data, so it needs deliberate care: explicit consent in
  the UI, spam protection, a documented retention period, and no third-party analytics attached.
- Do not ship this casually. An unprotected lead endpoint is a spam target.

### `POST /api/jd-match`

The genuinely interesting one, and the closest to Mayank's actual work: accept a job description,
compare it against real experience, and return an **honest** gap analysis.

```jsonc
// request  { "jobDescription": "..." }
// response
{
  "matches":  [ { "requirement": "RAG systems", "evidence": "domain-specific-rag-agent", "strength": "strong" } ],
  "gaps":     [ { "requirement": "Kubernetes at scale", "note": "Containers & Kubernetes Essentials only" } ],
  "summary": "..."
}
```

- **Effort: moderate–high.** Long input, careful prompting, real risk of flattery.
- **The hard part is not technical.** A tool that reports only matches is a sales pitch and worth
  nothing. The gaps have to be real, or the whole site's credibility argument collapses. Build the
  gap detection first and the match detection second.

### `GET /api/health`

Build SHA, build time, content counts. Two lines, useful for confirming a deploy took.

---

## Implementation order

1. `/api/health` — trivial, immediately useful
2. `/api/profile`, `/api/projects`, `/api/certifications` — pure serialisation, unblocks everything else
3. `/api/chat` via WebLLM, no server route — proves the grounded loop with zero infrastructure
4. `/api/chat` server variant, if in-browser latency proves unacceptable
5. `/api/jd-match`
6. `/api/lead`, only with consent and rate limiting in place

---

## What to add when the first route lands

- Rate limiting (Vercel KV or Upstash) before anything is public
- A `docs/API.md` with real request/response examples once shapes are settled
- Route tests — the current CI has none because there is nothing dynamic to test
- CORS policy: same-origin by default; open `/api/profile` deliberately if at all
