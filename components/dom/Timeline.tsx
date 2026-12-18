import { education, experience } from '@/content/profile'

/**
 * Career and education as one vertical spine.
 *
 * This is the section a recruiter scans first, so dates and employers are set
 * in mono at high contrast and nothing is hidden behind an interaction.
 */
export function Timeline() {
  return (
    <div className="grid gap-16 lg:grid-cols-[1.7fr_1fr] lg:gap-20">
      <div>
        <h3 className="eyebrow mb-8">Professional experience</h3>
        <ol className="relative border-l border-line pl-6 sm:pl-8">
          {experience.map((role) => (
            <li key={role.company} className="relative pb-12 last:pb-0">
              <span
                aria-hidden="true"
                className="absolute -left-[calc(1.5rem+4.5px)] top-2 size-2.5 rounded-full border border-signal bg-void sm:-left-[calc(2rem+4.5px)]"
              />
              <p className="font-mono text-2xs tracking-widest text-signal uppercase">
                {role.start} — {role.end}
              </p>
              <h4 className="mt-2 text-xl font-semibold text-ink">
                {role.href ? (
                  <a
                    href={role.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="underline decoration-line-strong underline-offset-4 transition-colors hover:text-signal"
                  >
                    {role.company} <span aria-hidden="true">↗</span>
                  </a>
                ) : (
                  role.company
                )}
              </h4>
              {role.qualifier && <p className="mt-0.5 text-xs text-ink-dim">{role.qualifier}</p>}
              <p className="mt-1 text-sm text-ink-soft">
                {role.location ? `${role.title} · ${role.location}` : role.title}
              </p>
              <ul className="mt-4 space-y-2.5">
                {role.bullets.map((bullet) => (
                  <li key={bullet} className="flex gap-3 text-sm leading-relaxed text-ink-dim">
                    <span aria-hidden="true" className="mt-2 size-1 shrink-0 rounded-full bg-line-strong" />
                    {bullet}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>

      <div>
        <h3 className="eyebrow mb-8">Education</h3>
        <ol className="space-y-6">
          {education.map((edu) => (
            <li key={edu.school} className="rounded-xl border border-line bg-surface p-5">
              <p className="font-mono text-2xs tracking-widest text-signal uppercase">
                {edu.start} — {edu.end}
              </p>
              <h4 className="mt-2 font-semibold text-ink">{edu.school}</h4>
              {edu.qualifier && <p className="mt-0.5 text-xs text-ink-dim">{edu.qualifier}</p>}
              <p className="mt-2 text-sm text-ink-soft">{edu.degree}</p>
              <p className="mt-3 flex items-center justify-between font-mono text-2xs text-ink-dim">
                <span>{edu.location}</span>
                <span>GPA {edu.gpa}</span>
              </p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
