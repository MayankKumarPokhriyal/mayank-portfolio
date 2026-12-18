'use client'

import { useSyncExternalStore } from 'react'

/**
 * Read browser-only values without setState-in-an-effect.
 *
 * Capability checks (WebGL, WebGPU, localStorage, hardwareConcurrency) cannot
 * run during SSR, and the obvious `useState(null)` + `useEffect(setState)`
 * shape triggers a cascading render on every mount. useSyncExternalStore is
 * the supported way to say "this value comes from outside React": it returns
 * the server snapshot during hydration and the real one immediately after.
 *
 * `read` must return a primitive, or a value stable across calls — React calls
 * it on every render and compares with Object.is.
 */
const neverChanges = () => () => {}

export function useClientValue<T>(read: () => T, serverValue: T): T {
  return useSyncExternalStore(neverChanges, read, () => serverValue)
}

function subscribeToScroll(onChange: () => void) {
  window.addEventListener('scroll', onChange, { passive: true })
  return () => window.removeEventListener('scroll', onChange)
}

/** True once the page has scrolled past `threshold` pixels. */
export function useScrolledPast(threshold: number): boolean {
  return useSyncExternalStore(
    subscribeToScroll,
    () => window.scrollY > threshold,
    () => false,
  )
}
