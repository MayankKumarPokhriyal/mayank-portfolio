import type { ProjectWithStats } from '@/lib/github'
import { formatUpdated, repoUrl } from '@/lib/github'
import { cn } from '@/lib/utils'

export function ProjectCard({ project, className }: { project: ProjectWithStats; className?: string }) {
  const href = project.stats?.url ?? repoUrl(project.repo)

  return (
    <article
      className={cn(
        'group relative flex flex-col rounded-xl border border-line bg-surface p-6 transition-colors duration-300 hover:border-signal/40 hover:bg-raised',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <p className="font-mono text-2xs tracking-widest text-signal uppercase">{project.domain}</p>
        {project.onResume && (
          <span className="shrink-0 rounded-full border border-line px-2 py-0.5 font-mono text-2xs text-ink-dim">
            on résumé
          </span>
        )}
      </div>

      <h3 className="mt-4 text-lg font-semibold text-ink">
        {/* Whole card is clickable via this stretched link, keeping one tab stop. */}
        <a href={href} target="_blank" rel="noreferrer noopener" className="after:absolute after:inset-0">
          {project.title}
          <span className="sr-only"> — open on GitHub</span>
        </a>
      </h3>

      <p className="mt-2 text-sm text-ink-soft">{project.blurb}</p>
      <p className="mt-4 text-sm leading-relaxed text-ink-dim">{project.detail}</p>

      {project.metric && (
        <p className="mt-5 flex items-baseline gap-2">
          <span className="font-mono text-xl text-ember">{project.metric.value}</span>
          <span className="font-mono text-2xs uppercase tracking-widest text-ink-dim">
            {project.metric.label}
          </span>
        </p>
      )}

      <ul className="mt-5 flex flex-wrap gap-1.5">
        {project.stack.map((tech) => (
          <li
            key={tech}
            className="rounded border border-line/70 px-2 py-1 font-mono text-2xs text-ink-dim"
          >
            {tech}
          </li>
        ))}
      </ul>

      <footer className="mt-6 flex items-center gap-4 border-t border-line pt-4 font-mono text-2xs text-ink-dim">
        <span className="text-signal transition-transform duration-300 group-hover:translate-x-0.5">
          GitHub ↗
        </span>
        {project.stats && (
          <>
            {project.stats.language && <span>{project.stats.language}</span>}
            {project.stats.stars > 0 && <span>★ {project.stats.stars}</span>}
            <span className="ml-auto">Updated {formatUpdated(project.stats.pushedAt)}</span>
          </>
        )}
      </footer>
    </article>
  )
}
