'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'

/**
 * Defers the whole 3D bundle until after the page is interactive.
 *
 * Two things matter here. First, ssr:false keeps three.js out of the server
 * render entirely. Second, we wait for an idle callback before importing, so
 * LCP is the hero text — the scene is decoration and must never compete with
 * content for the main thread during first paint.
 */
const SceneRoot = dynamic(() => import('@/components/canvas/SceneRoot'), { ssr: false })

export function SceneMount({ badgeCount }: { badgeCount: number }) {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    // Safari only shipped requestIdleCallback recently, so fall back to a
    // short timeout rather than assuming it exists.
    const ric = window.requestIdleCallback
    if (typeof ric === 'function') {
      const handle = ric(() => setReady(true), { timeout: 2000 })
      return () => window.cancelIdleCallback(handle)
    }

    const handle = window.setTimeout(() => setReady(true), 600)
    return () => window.clearTimeout(handle)
  }, [])

  if (!ready) return null
  return <SceneRoot badgeCount={badgeCount} />
}
