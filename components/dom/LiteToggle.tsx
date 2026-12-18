'use client'

import { LITE_STORAGE_KEY } from '@/lib/perf'
import { useClientValue } from '@/lib/useClientValue'
import { cn } from '@/lib/utils'

/**
 * Lets a visitor switch the WebGL journey off permanently.
 *
 * Some people are on a train, on battery, or simply want the facts — that
 * should be one click away rather than something they have to endure. The
 * choice persists in localStorage and is read by lib/perf.ts on every mount.
 */
export function LiteToggle() {
  const lite = useClientValue<boolean | null>(
    () => window.localStorage.getItem(LITE_STORAGE_KEY) === 'true',
    null,
  )

  function toggle() {
    window.localStorage.setItem(LITE_STORAGE_KEY, String(!lite))
    // The scene reads its tier once at mount, so a reload is the honest way to
    // apply the change everywhere rather than half-tearing down a live canvas.
    window.location.reload()
  }

  // Reserve the space until hydrated — otherwise the server guess flashes wrong.
  if (lite === null) return <div className="size-9" aria-hidden="true" />

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={lite}
      title={lite ? 'Turn 3D effects on' : 'Turn 3D effects off'}
      className={cn(
        'flex size-9 items-center justify-center rounded-full border font-mono text-2xs transition-colors',
        lite
          ? 'border-line text-ink-dim hover:text-ink'
          : 'border-signal/40 text-signal hover:bg-signal/10',
      )}
    >
      <span className="sr-only">{lite ? 'Enable 3D effects' : 'Disable 3D effects'}</span>
      <span aria-hidden="true">{lite ? '2D' : '3D'}</span>
    </button>
  )
}
