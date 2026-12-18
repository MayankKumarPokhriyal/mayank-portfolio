import type { Metadata } from 'next'
import Link from 'next/link'
import { Section } from '@/components/dom/Section'
import { WebGPUStatus } from '@/components/dom/WebGPUStatus'
import { GITHUB_USER } from '@/content/projects'

export const metadata: Metadata = {
  title: 'AI Lab',
  description:
    'Work in progress: a local-first assistant running entirely in your browser via WebGPU, grounded in a structured profile store so it cannot invent answers.',
}

const PLAN = [
  {
    step: '01',
    title: 'Grounded profile store',
    body: 'The same structured JSON memory that drives my agentic-profile project, so answers are retrieved rather than generated from a model’s vague recollection of a resume.',
    status: 'Done — shipping in the agentic-profile repo',
  },
  {
    step: '02',
    title: 'In-browser inference via WebGPU',
    body: 'WebLLM loads a quantised model into your GPU and runs it locally. No API key, no server, and nothing you type leaves your machine. Once cached, it works offline.',
    status: 'Next',
  },
  {
    step: '03',
    title: 'Tool-calling agent loop',
    body: 'Deterministic JSON tool calls against the profile store, project index and Credly data, with an explicit refusal path when the answer genuinely is not there.',
    status: 'Designed',
  },
  {
    step: '04',
    title: 'Agentic workflows',
    body: 'Longer-running tasks — read a job description, compare it against my actual experience, and produce an honest gap analysis rather than a sales pitch.',
    status: 'Exploring',
  },
]

export default function AiLabPage() {
  return (
    <Section
      id="ai-lab"
      index="—"
      eyebrow="Work in progress"
      title="An assistant that runs in your browser, not on my server."
      lede="I build agentic and RAG systems for a living, so this site should eventually be one. The plan is a local-first assistant you can interrogate about my work — running entirely on your device via WebGPU, grounded in structured data so it cannot make things up."
      className="pt-36"
    >
      <WebGPUStatus />

      <ol className="mt-14 grid gap-5 md:grid-cols-2">
        {PLAN.map((item) => (
          <li key={item.step} className="rounded-xl border border-line bg-surface p-6">
            <div className="flex items-center justify-between gap-4">
              <span className="font-mono text-2xs tracking-widest text-signal">{item.step}</span>
              <span className="rounded-full border border-line px-2.5 py-0.5 font-mono text-2xs text-ink-dim">
                {item.status}
              </span>
            </div>
            <h3 className="mt-4 text-lg font-semibold text-ink">{item.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-dim">{item.body}</p>
          </li>
        ))}
      </ol>

      <div className="mt-14 max-w-2xl border-t border-line pt-8">
        <p className="text-sm text-ink-dim">
          Until this is live, the working version runs locally through Ollama.{' '}
          <a
            href={`https://github.com/${GITHUB_USER}/mayank-agentic-ai-profile`}
            target="_blank"
            rel="noreferrer noopener"
            className="text-signal underline decoration-line-strong underline-offset-4 transition-colors hover:text-ink"
          >
            See the agentic profile repo ↗
          </a>{' '}
          — or just read the{' '}
          <Link
            href="/projects"
            className="text-signal underline decoration-line-strong underline-offset-4 transition-colors hover:text-ink"
          >
            projects
          </Link>{' '}
          the old-fashioned way.
        </p>
      </div>
    </Section>
  )
}
