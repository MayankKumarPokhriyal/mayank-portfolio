import type { Metadata } from 'next'
import { Section } from '@/components/dom/Section'
import { CertificationsGrid } from '@/components/dom/CertificationsGrid'
import {
  certifications,
  certificationCount,
  certificationYears,
  credlyCount,
  credlyFetchedAt,
  credlyProfileUrl,
} from '@/lib/certifications'

export const metadata: Metadata = {
  title: 'Certifications',
  description:
    'Verified certifications from IBM, Kyndryl, Interskill, Cognitive Class and Udemy covering data science, deep learning, cloud and DevOps — each linking to its official credential.',
}

export default function CertificationsPage() {
  const span = `${Math.min(...certificationYears)}–${Math.max(...certificationYears)}`

  return (
    <Section
      id="certifications"
      index="—"
      eyebrow="Certifications"
      title={`${certificationCount} credentials, ${span}.`}
      lede="Earned across my time at IBM and Kyndryl, plus independent study. Every card links straight to its official record, so you can confirm any of them without taking my word for it."
      className="pt-36"
    >
      <CertificationsGrid badges={certifications} />

      <p className="mt-14 max-w-2xl border-t border-line pt-6 text-sm text-ink-dim">
        {credlyCount} of these are Credly badges, synced on {credlyFetchedAt} —{' '}
        <a
          href={credlyProfileUrl}
          target="_blank"
          rel="noreferrer noopener"
          className="text-signal underline decoration-line-strong underline-offset-4 transition-colors hover:text-ink"
        >
          view the full Credly profile ↗
        </a>
        . The rest are issued by Cognitive Class and Udemy and link to those issuers directly.
      </p>
    </Section>
  )
}
