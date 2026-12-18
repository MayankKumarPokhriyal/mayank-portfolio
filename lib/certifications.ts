import type { Badge } from '@/components/dom/CertificationsGrid'
import credly from '@/content/certifications.json'
import { extraCertifications } from '@/content/certifications-extra'

/**
 * The full credential list: generated Credly badges plus hand-maintained
 * credentials from other issuers.
 *
 * Both pages read from here so the counts can never drift apart.
 */
const CATEGORY_RANK: Record<string, number> = {
  'AI & Data Science': 0,
  'Cloud & DevOps': 1,
  'Enterprise Systems': 2,
  Other: 3,
}

export const certifications: Badge[] = [...(credly.badges as Badge[]), ...extraCertifications].sort(
  (a, b) => {
    const d = (CATEGORY_RANK[a.category] ?? 9) - (CATEGORY_RANK[b.category] ?? 9)
    return d !== 0 ? d : b.issuedAt.localeCompare(a.issuedAt)
  },
)

export const certificationCount = certifications.length

export const certificationsByCategory: Record<string, number> = certifications.reduce(
  (acc, b) => ({ ...acc, [b.category]: (acc[b.category] ?? 0) + 1 }),
  {} as Record<string, number>,
)

export const certificationYears = certifications.map((b) => b.year)

export const credlyProfileUrl = credly.profileUrl
export const credlyFetchedAt = credly.fetchedAt
export const credlyCount = credly.badges.length
