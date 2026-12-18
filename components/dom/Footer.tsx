import Link from 'next/link'
import { profile, socials } from '@/content/profile'

export function Footer() {
  return (
    <footer className="layer border-t border-line bg-surface">
      {/*
       * The learner call-out Mayank asked for: a quiet line at the bottom for
       * engineers who want to follow the same path. Deliberately understated —
       * it should feel like an offer, not a funnel.
       */}
      <div className="border-b border-line">
        <Link
          href="/learn"
          className="group mx-auto flex max-w-7xl flex-col gap-1 px-5 py-8 transition-colors hover:bg-raised sm:px-8"
        >
          <span className="eyebrow">For engineers starting out</span>
          <span className="flex items-center gap-3 font-display text-xl text-ink sm:text-2xl">
            Want to become an AI engineer?
            <span className="text-signal transition-transform duration-300 group-hover:translate-x-1.5">→</span>
          </span>
          <span className="max-w-2xl text-sm text-ink-dim">
            The roadmaps, books, courses and practice sets I actually used — free unless marked otherwise,
            each with a note on when it is worth your time.
          </span>
        </Link>
      </div>

      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <p className="font-display text-lg text-ink">{profile.name}</p>
            <p className="mt-1 font-mono text-xs text-ink-dim">
              {profile.role} · {profile.location}
            </p>
            <a
              href={`mailto:${profile.email}`}
              className="mt-4 inline-block text-sm text-ink-soft underline decoration-line-strong underline-offset-4 transition-colors hover:text-signal"
            >
              {profile.email}
            </a>
            <p className="mt-1 font-mono text-xs text-ink-dim">{profile.phone}</p>
          </div>

          <nav aria-label="Site">
            <p className="eyebrow mb-4">Pages</p>
            <ul className="space-y-2.5 text-sm">
              {[
                { href: '/', label: 'Home' },
                { href: '/projects', label: 'Projects' },
                { href: '/certifications', label: 'Certifications' },
                { href: '/learn', label: 'Learn' },
                { href: '/ai-lab', label: 'AI Lab' },
              ].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-ink-dim transition-colors hover:text-signal">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Elsewhere">
            <p className="eyebrow mb-4">Elsewhere</p>
            <ul className="space-y-2.5 text-sm">
              {socials.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="text-ink-dim transition-colors hover:text-signal"
                  >
                    {s.label} <span aria-hidden="true">↗</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-line pt-6 font-mono text-2xs text-ink-dim sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {profile.name}</p>
          <p>Built with Next.js, React Three Fiber and GSAP.</p>
        </div>
      </div>
    </footer>
  )
}
