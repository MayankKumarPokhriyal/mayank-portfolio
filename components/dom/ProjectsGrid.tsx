'use client'

import { useMemo, useState } from 'react'
import type { ProjectWithStats } from '@/lib/github'
import { domains, type Domain } from '@/content/projects'
import { ProjectCard } from './ProjectCard'
import { cn } from '@/lib/utils'

type Filter = Domain | 'All'

export function ProjectsGrid({ projects }: { projects: ProjectWithStats[] }) {
  const [filter, setFilter] = useState<Filter>('All')

  const counts = useMemo(() => {
    const map = new Map<Filter, number>([['All', projects.length]])
    for (const d of domains) map.set(d, projects.filter((p) => p.domain === d).length)
    return map
  }, [projects])

  const visible = filter === 'All' ? projects : projects.filter((p) => p.domain === filter)
  const filters: Filter[] = ['All', ...domains]

  return (
    <>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter projects by domain">
        {filters.map((f) => {
          const count = counts.get(f) ?? 0
          if (count === 0) return null
          const active = filter === f
          return (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              aria-pressed={active}
              className={cn(
                'rounded-full border px-4 py-2 font-mono text-xs transition-colors',
                active
                  ? 'border-signal bg-signal/15 text-signal'
                  : 'border-line text-ink-dim hover:border-line-strong hover:text-ink',
              )}
            >
              {f} <span className="text-ink-dim">({count})</span>
            </button>
          )
        })}
      </div>

      {/* Announce the result count so filtering is perceivable without sight */}
      <p aria-live="polite" className="mt-6 font-mono text-2xs text-ink-dim">
        Showing {visible.length} {visible.length === 1 ? 'project' : 'projects'}
        {filter !== 'All' && ` in ${filter}`}
      </p>

      <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {visible.map((project) => (
          <ProjectCard key={project.repo} project={project} />
        ))}
      </div>
    </>
  )
}
