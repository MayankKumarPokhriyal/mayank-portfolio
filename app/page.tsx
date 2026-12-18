import Link from 'next/link'
import { Hero } from '@/components/dom/Hero'
import { Section } from '@/components/dom/Section'
import { Timeline } from '@/components/dom/Timeline'
import { ProjectCard } from '@/components/dom/ProjectCard'
import { SceneMount } from '@/components/dom/SceneMount'
import { getProjectsWithStats } from '@/lib/github'
import { platformExperience, profile, skills } from '@/content/profile'
import { certificationCount, certificationsByCategory } from '@/lib/certifications'

// Rebuild daily so GitHub stars and last-pushed dates stay current without
// hitting the API on every request.
export const revalidate = 86_400

export default async function HomePage() {
  const all = await getProjectsWithStats()
  const featured = all.filter((p) => p.featured).slice(0, 6)

  return (
    <>
      {/* The journey renders behind everything below; the DOM is unchanged
          whether or not it mounts. */}
      <SceneMount badgeCount={certificationCount} />

      {/* ACT 1 — Emergence */}
      <Hero />

      {/* ACT 2 — Canyon */}
      <Section
        id="path"
        index="01"
        eyebrow="The path"
        title="From data pipelines at IBM to agentic AI systems."
        lede="Five years building ML that had to stay up in production, and a master's to go deeper on the theory underneath it."
      >
        <Timeline />
      </Section>

      {/* ACT 3 — Core */}
      <Section
        id="core"
        index="02"
        eyebrow="What I do"
        title="I build AI systems that survive contact with real traffic."
        lede={profile.detail}
      >
        <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
          <div>
            <h3 className="eyebrow mb-6">Platform experience</h3>
            <ul className="space-y-4">
              {platformExperience.map((item) => (
                <li key={item} className="flex gap-3 text-sm leading-relaxed text-ink-soft">
                  <span aria-hidden="true" className="mt-2 size-1 shrink-0 rounded-full bg-signal" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="eyebrow mb-6">Stack</h3>
            <dl className="space-y-6">
              {skills.map((group) => (
                <div key={group.label} className="border-t border-line pt-4">
                  <dt className="font-mono text-2xs uppercase tracking-widest text-ink-dim">
                    {group.label}
                  </dt>
                  <dd className="mt-3 flex flex-wrap gap-1.5">
                    {group.items.map((item) => (
                      <span
                        key={item}
                        className="rounded border border-line/70 bg-surface px-2.5 py-1 font-mono text-2xs text-ink-soft"
                      >
                        {item}
                      </span>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </Section>

      {/* ACT 4 — Constellation */}
      <Section
        id="work"
        index="03"
        eyebrow="Selected work"
        title="Six projects worth your time."
        lede="Local-first agents, retrieval pipelines over documents nobody wants to read, and deep learning on wearable sensor data."
      >
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {featured.map((project) => (
            <ProjectCard key={project.repo} project={project} />
          ))}
        </div>

        <Link
          href="/projects"
          className="mt-10 inline-flex items-center gap-2 font-mono text-sm text-signal transition-colors hover:text-ink"
        >
          All {all.length} curated projects
          <span aria-hidden="true">→</span>
        </Link>
      </Section>

      {/* ACT 5 — Vault */}
      <Section
        id="credentials"
        index="04"
        eyebrow="Credentials"
        title={`${certificationCount} certifications, every one independently verifiable.`}
        lede="Issued by IBM, Kyndryl, Interskill, Cognitive Class and Udemy between 2019 and 2024. Each one links to its official record — please check them."
      >
        <div className="grid gap-4 sm:grid-cols-3">
          {Object.entries(certificationsByCategory).map(([category, count]) => (
            <div key={category} className="rounded-xl border border-line bg-surface p-6">
              <p className="font-mono text-3xl text-signal">{count}</p>
              <p className="mt-2 text-sm text-ink-soft">{category}</p>
            </div>
          ))}
        </div>

        <Link
          href="/certifications"
          className="mt-10 inline-flex items-center gap-2 font-mono text-sm text-signal transition-colors hover:text-ink"
        >
          Browse and verify all {certificationCount}
          <span aria-hidden="true">→</span>
        </Link>
      </Section>
    </>
  )
}
