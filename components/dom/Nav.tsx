'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { profile } from '@/content/profile'
import { useScrolledPast } from '@/lib/useClientValue'
import { cn } from '@/lib/utils'
import { LiteToggle } from './LiteToggle'

const LINKS = [
  { href: '/', label: 'Home' },
  { href: '/projects', label: 'Projects' },
  { href: '/certifications', label: 'Certifications' },
  { href: '/learn', label: 'Learn' },
  { href: '/ai-lab', label: 'AI Lab' },
]

export function Nav() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const scrolled = useScrolledPast(24)

  // The panel closes from the click that navigates (see onClick below) rather
  // than from a pathname effect — same result, no cascading render.

  // Trap the page behind the open panel, and let Escape dismiss it.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-40 transition-colors duration-300',
        scrolled || open ? 'border-b border-line bg-void/85 backdrop-blur-xl' : 'border-b border-transparent',
      )}
    >
      <nav aria-label="Primary" className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
        {/* No aria-label here on purpose: an accessible name that does not
            contain the visible text ("pokhriyal.com") breaks voice control,
            where users say what they can see. The visible text is the name. */}
        <Link
          href="/"
          className="group flex items-center gap-2.5 font-mono text-sm tracking-tight text-ink"
        >
          <span className="size-2 rounded-full bg-signal transition-shadow group-hover:shadow-[0_0_12px_var(--color-signal)]" />
          <span className="hidden sm:inline">pokhriyal.com</span>
          <span className="sm:hidden">MKP</span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {LINKS.map((link) => {
            const active = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href)
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative rounded-full px-3.5 py-2 font-mono text-xs tracking-wide transition-colors',
                  active ? 'text-signal' : 'text-ink-dim hover:text-ink',
                )}
              >
                {link.label}
                {active && <span className="absolute inset-x-3.5 -bottom-px h-px bg-signal" />}
              </Link>
            )
          })}
        </div>

        <div className="flex items-center gap-2">
          <LiteToggle />
          <a
            href={profile.resumePath}
            download
            className="hidden rounded-full border border-signal/40 bg-signal/10 px-4 py-2 font-mono text-xs text-signal transition-colors hover:bg-signal hover:text-void sm:inline-block"
          >
            Résumé ↓
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="flex size-10 items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-line-strong md:hidden"
          >
            <span className="relative block h-3 w-4" aria-hidden="true">
              <span
                className={cn(
                  'absolute inset-x-0 top-0 h-px bg-current transition-transform duration-300',
                  open && 'translate-y-1.5 rotate-45',
                )}
              />
              <span
                className={cn(
                  'absolute inset-x-0 bottom-0 h-px bg-current transition-transform duration-300',
                  open && '-translate-y-1.5 -rotate-45',
                )}
              />
            </span>
          </button>
        </div>
      </nav>

      <div
        id="mobile-nav"
        hidden={!open}
        className="border-t border-line bg-void px-5 pb-8 pt-4 md:hidden"
      >
        <ul className="flex flex-col">
          {LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                onClick={() => setOpen(false)}
                className="block border-b border-line/60 py-4 font-display text-xl text-ink transition-colors hover:text-signal"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
        <a
          href={profile.resumePath}
          download
          onClick={() => setOpen(false)}
          className="mt-6 block rounded-full bg-signal px-5 py-3 text-center font-mono text-sm text-void"
        >
          Download résumé ↓
        </a>
      </div>
    </header>
  )
}
