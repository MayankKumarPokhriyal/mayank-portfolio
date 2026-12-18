import type { Metadata } from 'next'
import { Section } from '@/components/dom/Section'
import { learnIntro, resourceGroups } from '@/content/resources'
import { cn } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'Learn',
  description:
    'A free, ordered path to becoming an AI engineer: roadmaps, probability and deep learning books, NeetCode practice, Microsoft and Anthropic training — with notes on when each is worth your time.',
}

const COST_STYLES: Record<string, string> = {
  Free: 'border-signal/40 text-signal',
  'Free tier': 'border-ember/40 text-ember',
  Paid: 'border-line-strong text-ink-dim',
}

export default function LearnPage() {
  return (
    <Section
      id="learn"
      index="—"
      eyebrow="For engineers starting out"
      title={learnIntro.heading}
      lede={learnIntro.body}
      className="pt-36"
    >
      <div className="grid gap-16 lg:grid-cols-[220px_1fr] lg:gap-20">
        {/* Sticky stage index — orientation while reading a long page */}
        <nav aria-label="Stages" className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow mb-4">Stages</p>
          <ol className="space-y-3">
            {resourceGroups.map((group) => (
              <li key={group.id}>
                <a
                  href={`#${group.id}`}
                  className="block font-mono text-xs text-ink-dim transition-colors hover:text-signal"
                >
                  {group.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="space-y-20">
          {resourceGroups.map((group) => (
            <section key={group.id} id={group.id} className="scroll-mt-28">
              <h2 className="font-mono text-sm tracking-widest text-signal uppercase">{group.title}</h2>
              <p className="mt-3 max-w-xl text-lg text-ink-soft">{group.purpose}</p>
              <div className="rule mt-6" />

              <ul className="mt-8 space-y-4">
                {group.resources.map((resource) => (
                  <li
                    key={resource.href}
                    className="group relative rounded-xl border border-line bg-surface p-6 transition-colors hover:border-signal/40 hover:bg-raised"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-semibold text-ink">
                          <a
                            href={resource.href}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="after:absolute after:inset-0"
                          >
                            {resource.title}
                            <span className="ml-2 inline-block text-signal transition-transform duration-300 group-hover:translate-x-1">
                              ↗
                            </span>
                          </a>
                        </h3>
                        <p className="mt-1 font-mono text-2xs tracking-widest text-ink-dim uppercase">
                          {resource.source}
                        </p>
                      </div>
                      <span
                        className={cn(
                          'shrink-0 rounded-full border px-2.5 py-1 font-mono text-2xs',
                          COST_STYLES[resource.cost],
                        )}
                      >
                        {resource.cost}
                      </span>
                    </div>

                    <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-soft">{resource.note}</p>
                  </li>
                ))}
              </ul>
            </section>
          ))}

          <p className="max-w-2xl border-t border-line pt-8 text-sm text-ink-dim">{learnIntro.closing}</p>
        </div>
      </div>
    </Section>
  )
}
