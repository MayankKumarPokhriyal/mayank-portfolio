/**
 * Regenerates content/certifications.json from the public Credly profile.
 *
 * Credly's badge page is client-rendered, so scraping the HTML returns nothing.
 * The same URL with `Accept: application/json` returns the full badge payload
 * without authentication — that is what we use.
 *
 * Run: npm run fetch:credly
 */
import { writeFile, mkdir } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const VANITY = 'mayank-kumar-pokhriyal'
const OUT = resolve(dirname(fileURLToPath(import.meta.url)), '../content/certifications.json')

/** Badges whose subject matter is mainframe-era rather than AI/data. */
const MAINFRAME = /mainframe|z\/os|sdsf|smp\/e|zowe/i

function categorize(name) {
  if (/deep learning|tensorflow|machine learning|data science|python|data analysis|data visualization|statistics|spark|big data/i.test(name)) {
    return 'AI & Data Science'
  }
  if (/cloud|kubernetes|container|devops/i.test(name)) return 'Cloud & DevOps'
  if (MAINFRAME.test(name)) return 'Enterprise Systems'
  return 'Other'
}

async function main() {
  const res = await fetch(
    `https://www.credly.com/users/${VANITY}/badges?sort=-state_updated_at&page=1`,
    { headers: { Accept: 'application/json', 'User-Agent': 'Mozilla/5.0' } },
  )
  if (!res.ok) throw new Error(`Credly responded ${res.status}`)

  const { data, metadata } = await res.json()
  if (!Array.isArray(data) || data.length === 0) throw new Error('Credly returned no badges')

  const badges = data
    .map((b) => {
      const t = b.badge_template
      const issuer = b.issuer.entities.find((e) => e.primary)?.entity.name ?? 'Unknown'
      const authorizedBy = b.issuer.entities.find((e) => !e.primary)?.entity.name ?? null
      return {
        id: b.id,
        name: t.name.replace(/\s*[–-]\s*/g, ' – ').trim(),
        issuer,
        authorizedBy,
        level: t.level ?? null,
        issuedAt: b.issued_at_date,
        year: Number(b.issued_at_date.slice(0, 4)),
        imageUrl: t.image_url,
        verifyUrl: `https://www.credly.com/badges/${b.id}/public_url`,
        // Credly skill tags include Interskill's internal course codes (PWID-B0624700)
        // and bare acronyms that mean nothing out of context. Keep the readable ones.
        skills: (t.skills ?? [])
          .map((s) => s.name)
          .filter((s) => !/^PWID-/i.test(s) && s.length > 3)
          .slice(0, 6),
        category: categorize(t.name),
      }
    })
    // Newest-first would lead with 2024 mainframe badges. On an AI engineer's
    // site the AI and data credentials should come first; date orders within.
    .sort((a, b) => {
      const rank = { 'AI & Data Science': 0, 'Cloud & DevOps': 1, 'Enterprise Systems': 2, Other: 3 }
      const d = rank[a.category] - rank[b.category]
      return d !== 0 ? d : b.issuedAt.localeCompare(a.issuedAt)
    })

  const payload = {
    source: 'credly',
    profileUrl: `https://www.credly.com/users/${VANITY}/badges`,
    fetchedAt: new Date().toISOString().slice(0, 10),
    total: badges.length,
    badges,
  }

  await mkdir(dirname(OUT), { recursive: true })
  await writeFile(OUT, JSON.stringify(payload, null, 2) + '\n')

  console.log(`Wrote ${badges.length} badges (Credly reports ${metadata.total_count}) → content/certifications.json`)
  for (const [cat, n] of Object.entries(
    badges.reduce((acc, b) => ({ ...acc, [b.category]: (acc[b.category] ?? 0) + 1 }), {}),
  )) {
    console.log(`  ${cat}: ${n}`)
  }
}

main().catch((err) => {
  console.error('Credly fetch failed:', err.message)
  process.exit(1)
})
