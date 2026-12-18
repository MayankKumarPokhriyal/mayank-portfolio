import type { Metadata } from 'next'
import { Section } from '@/components/dom/Section'
import { ProjectsGrid } from '@/components/dom/ProjectsGrid'
import { getProjectsWithStats } from '@/lib/github'
import { GITHUB_USER } from '@/content/projects'

export const revalidate = 86_400

export const metadata: Metadata = {
  title: 'Projects',
  description:
    'Agentic AI, retrieval-augmented generation, multimodal deep learning and MLOps projects by Mayank Kumar Pokhriyal — each linked to its source on GitHub.',
}

export default async function ProjectsPage() {
  const projects = await getProjectsWithStats()

  return (
    <Section
      id="projects"
      index="—"
      eyebrow="Projects"
      title="Twelve projects, curated from ninety-three repositories."
      lede="My GitHub also holds several years of coursework and forked training material. This page is the deliberate subset: things I designed, built and would happily walk you through line by line."
      className="pt-36"
    >
      <ProjectsGrid projects={projects} />

      <p className="mt-14 max-w-2xl border-t border-line pt-6 text-sm text-ink-dim">
        Stars, language and last-updated dates are pulled live from the GitHub API and refreshed daily.
        Everything else is written by hand.{' '}
        <a
          href={`https://github.com/${GITHUB_USER}?tab=repositories`}
          target="_blank"
          rel="noreferrer noopener"
          className="text-signal underline decoration-line-strong underline-offset-4 transition-colors hover:text-ink"
        >
          Browse all repositories ↗
        </a>
      </p>
    </Section>
  )
}
