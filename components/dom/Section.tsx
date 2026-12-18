import { cn } from '@/lib/utils'

type SectionProps = {
  id: string
  /** Two-digit act number, e.g. "02". */
  index?: string
  eyebrow?: string
  title?: string
  lede?: string
  children: React.ReactNode
  className?: string
}

/**
 * Standard section shell. Every landing-page act uses this so the numbering,
 * rhythm and heading hierarchy stay consistent as the scroll journey moves
 * behind them.
 */
export function Section({ id, index, eyebrow, title, lede, children, className }: SectionProps) {
  return (
    <section id={id} className={cn('layer mx-auto w-full max-w-7xl px-5 py-24 sm:px-8 md:py-32', className)}>
      {(eyebrow || title) && (
        <header className="mb-12 md:mb-16">
          {eyebrow && (
            <p className="eyebrow flex items-center gap-3">
              {index && <span className="text-ink-dim">{index}</span>}
              {eyebrow}
            </p>
          )}
          {title && <h2 className="mt-4 max-w-3xl text-2xl font-semibold text-ink md:text-3xl">{title}</h2>}
          {lede && <p className="mt-5 max-w-2xl text-lg text-ink-soft">{lede}</p>}
          <div className="rule mt-8" />
        </header>
      )}
      {children}
    </section>
  )
}
