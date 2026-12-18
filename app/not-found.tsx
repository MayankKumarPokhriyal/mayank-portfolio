import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="layer mx-auto flex min-h-[70svh] max-w-7xl flex-col justify-center px-5 pt-36 pb-20 sm:px-8">
      <p className="eyebrow">404</p>
      <h1 className="mt-5 max-w-2xl text-3xl font-bold text-ink">
        That page does not exist.
      </h1>
      <p className="mt-5 max-w-xl text-lg text-ink-soft">
        It may have been part of the old site. Everything worth reading is one of these:
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        {[
          { href: '/', label: 'Home' },
          { href: '/projects', label: 'Projects' },
          { href: '/certifications', label: 'Certifications' },
          { href: '/learn', label: 'Learn' },
        ].map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="rounded-full border border-line-strong px-5 py-2.5 font-mono text-sm text-ink transition-colors hover:border-signal hover:text-signal"
          >
            {l.label}
          </Link>
        ))}
      </div>
    </div>
  )
}
