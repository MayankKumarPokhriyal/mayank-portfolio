'use client'

import { AI_LAB_ENABLED, hasWebGPU } from '@/lib/ai/types'
import { useClientValue } from '@/lib/useClientValue'
import { cn } from '@/lib/utils'

/**
 * Honest status panel for the not-yet-live Lab.
 *
 * It reports whether *your* browser could run local inference today. That is
 * useful information rather than a fake demo, and it makes the disabled CTA
 * feel like a roadmap instead of a dead button.
 */
export function WebGPUStatus() {
  // null on the server, real answer immediately after hydration.
  const supported = useClientValue<boolean | null>(hasWebGPU, null)

  const detail =
    supported === null
      ? 'Checking your browser…'
      : supported
        ? 'Your browser supports WebGPU — it will be able to run the model locally when this ships.'
        : 'Your browser does not expose WebGPU yet. Chrome, Edge, Firefox 141+ and Safari 26 all support it; this page will work there.'

  return (
    <div className="rounded-xl border border-line bg-surface p-6 sm:p-8">
      <div className="flex flex-wrap items-center gap-3">
        <span
          className={cn(
            'size-2 rounded-full',
            supported === null ? 'bg-ink-dim' : supported ? 'animate-pulse bg-signal' : 'bg-ember',
          )}
          aria-hidden="true"
        />
        <p className="font-mono text-2xs tracking-widest uppercase text-ink-dim">
          WebGPU ·{' '}
          {supported === null ? 'checking' : supported ? 'available' : 'unavailable'}
        </p>
      </div>

      <p className="mt-4 max-w-2xl text-sm text-ink-soft">{detail}</p>

      <button
        type="button"
        disabled={!AI_LAB_ENABLED}
        className="mt-6 cursor-not-allowed rounded-full border border-line px-5 py-3 font-mono text-sm text-ink-dim disabled:opacity-60"
      >
        Start the assistant — not live yet
      </button>

      <p className="mt-3 font-mono text-2xs text-ink-dim">
        No API key, no server, nothing sent anywhere. That is the whole point.
      </p>
    </div>
  )
}
