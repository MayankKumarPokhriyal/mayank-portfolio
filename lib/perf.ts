/**
 * Device tiering for the 3D journey.
 *
 * The landing page runs a persistent WebGL scene. That is fine on a laptop and
 * hostile on a mid-range phone, so every expensive knob reads from a tier
 * decided once at mount. A recruiter on a three-year-old Android must still get
 * a fast, readable page — the 3D is decoration, never the content.
 */

export type Tier = 'high' | 'low' | 'off'

export type SceneQuality = {
  tier: Tier
  /** Points in the neural field. */
  particles: number
  /** Connection lines drawn between nearby particles. */
  connections: number
  maxDpr: number
  /** Cheap additive glow; first thing dropped. */
  bloom: boolean
  antialias: boolean
}

export const QUALITY: Record<Tier, SceneQuality> = {
  high: { tier: 'high', particles: 4000, connections: 900, maxDpr: 2, bloom: true, antialias: true },
  low: { tier: 'low', particles: 800, connections: 160, maxDpr: 1, bloom: false, antialias: false },
  off: { tier: 'off', particles: 0, connections: 0, maxDpr: 1, bloom: false, antialias: false },
}

export const LITE_STORAGE_KEY = 'pokhriyal:lite-mode'

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function supportsWebGL(): boolean {
  if (typeof document === 'undefined') return false
  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'))
  } catch {
    return false
  }
}

/**
 * Resolve the tier. Order matters: an explicit user choice and an OS-level
 * motion preference both outrank hardware capability.
 */
export function detectTier(): Tier {
  if (typeof window === 'undefined') return 'off'

  if (window.localStorage.getItem(LITE_STORAGE_KEY) === 'true') return 'off'
  if (prefersReducedMotion()) return 'off'
  if (!supportsWebGL()) return 'off'

  const cores = navigator.hardwareConcurrency ?? 4
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4
  const coarsePointer = window.matchMedia('(pointer: coarse)').matches

  if (cores <= 4 || memory <= 4) return 'low'
  // Touch devices get the reduced scene even when they report strong specs —
  // sustained WebGL is a battery and thermal problem, not just a framerate one.
  if (coarsePointer) return 'low'

  return 'high'
}

export function getQuality(tier: Tier): SceneQuality {
  return QUALITY[tier]
}
