'use client'

import Image from 'next/image'
import { useMemo, useState } from 'react'
import { cn } from '@/lib/utils'

export type Badge = {
  id: string
  name: string
  issuer: string
  authorizedBy: string | null
  level: string | null
  issuedAt: string
  year: number
  /** Credly serves official badge art; other issuers do not, hence null. */
  imageUrl: string | null
  verifyUrl: string
  skills: string[]
  category: string
}

type Facet = 'category' | 'year'

/** Which service actually hosts the credential record. */
function verifierName(verifyUrl: string): string {
  if (verifyUrl.includes('credly.com')) return 'Credly'
  if (verifyUrl.includes('cognitiveclass.ai')) return 'Cognitive Class'
  if (verifyUrl.includes('udemy.com')) return 'Udemy'
  if (verifyUrl.includes('skilljar.com')) return 'Anthropic'
  if (verifyUrl.includes('datacamp.com')) return 'DataCamp'
  if (verifyUrl.includes('linkedin.com')) return 'LinkedIn'
  return 'the issuer'
}

export function CertificationsGrid({ badges }: { badges: Badge[] }) {
  const [facet, setFacet] = useState<Facet>('category')
  const [value, setValue] = useState<string>('All')

  const options = useMemo(() => {
    const raw = badges.map((b) => (facet === 'category' ? b.category : String(b.year)))
    const counts = new Map<string, number>()
    for (const r of raw) counts.set(r, (counts.get(r) ?? 0) + 1)
    const sorted = [...counts.entries()].sort((a, b) =>
      facet === 'year' ? Number(b[0]) - Number(a[0]) : b[1] - a[1],
    )
    return [['All', badges.length] as [string, number], ...sorted]
  }, [badges, facet])

  const visible =
    value === 'All'
      ? badges
      : badges.filter((b) => (facet === 'category' ? b.category : String(b.year)) === value)

  function switchFacet(next: Facet) {
    setFacet(next)
    setValue('All')
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
        <div className="flex items-center gap-1 rounded-full border border-line p-1" role="group" aria-label="Group badges by">
          {(['category', 'year'] as Facet[]).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => switchFacet(f)}
              aria-pressed={facet === f}
              className={cn(
                'rounded-full px-3.5 py-1.5 font-mono text-2xs capitalize transition-colors',
                facet === f ? 'bg-signal text-void' : 'text-ink-dim hover:text-ink',
              )}
            >
              by {f}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label={`Filter by ${facet}`}>
          {options.map(([opt, count]) => (
            <button
              key={opt}
              type="button"
              onClick={() => setValue(opt)}
              aria-pressed={value === opt}
              className={cn(
                'rounded-full border px-3.5 py-1.5 font-mono text-2xs transition-colors',
                value === opt
                  ? 'border-signal bg-signal/15 text-signal'
                  : 'border-line text-ink-dim hover:border-line-strong hover:text-ink',
              )}
            >
              {/* No opacity dimming on the count — stacking it on already-dim
                  text drops contrast to 2.95:1, below the 4.5:1 minimum. */}
              {opt} ({count})
            </button>
          ))}
        </div>
      </div>

      <p aria-live="polite" className="mt-6 font-mono text-2xs text-ink-dim">
        Showing {visible.length} of {badges.length} credentials
      </p>

      <ul className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {visible.map((badge) => (
          <li
            key={badge.id}
            className="group relative flex gap-5 rounded-xl border border-line bg-surface p-5 transition-colors hover:border-signal/40 hover:bg-raised"
          >
            {badge.imageUrl ? (
              <Image
                src={badge.imageUrl}
                alt=""
                width={72}
                height={72}
                className="size-16 shrink-0 self-start object-contain"
                // Nearly 30 badges; only the first screenful needs to be eager.
                loading="lazy"
              />
            ) : (
              // Non-Credly issuers have no badge artwork — a typographic mark
              // keeps the grid aligned instead of leaving a ragged gap.
              <span
                aria-hidden="true"
                className="flex size-16 shrink-0 items-center justify-center self-start rounded-lg border border-line bg-void font-mono text-2xs tracking-widest text-ink-dim"
              >
                {badge.issuer.slice(0, 3).toUpperCase()}
              </span>
            )}
            <div className="min-w-0">
              <p className="font-mono text-2xs tracking-widest text-signal uppercase">
                {badge.year} · {badge.issuer}
              </p>
              <h3 className="mt-1.5 text-sm font-semibold leading-snug text-ink">
                <a
                  href={badge.verifyUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="after:absolute after:inset-0"
                >
                  {badge.name}
                </a>
              </h3>
              {badge.authorizedBy && (
                <p className="mt-1 text-xs text-ink-dim">Authorized by {badge.authorizedBy}</p>
              )}
              {badge.skills.length > 0 && (
                <p className="mt-3 line-clamp-2 font-mono text-2xs text-ink-dim">
                  {badge.skills.join(' · ')}
                </p>
              )}
              {/* Name the actual verifier — not everything is a Credly badge. */}
              <p className="mt-3 font-mono text-2xs text-signal transition-transform duration-300 group-hover:translate-x-0.5">
                Verify on {verifierName(badge.verifyUrl)} ↗
              </p>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
