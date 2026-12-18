'use client'

import { Canvas } from '@react-three/fiber'
import { detectTier, getQuality } from '@/lib/perf'
import { useClientValue } from '@/lib/useClientValue'
import { useJourneyScroll } from './useJourneyScroll'
import { Journey } from './Journey'
import { START_Z } from './world'

/**
 * The fixed WebGL layer behind the page.
 *
 * pointer-events are off so the canvas never intercepts a click, and the whole
 * thing is aria-hidden — it carries no information the DOM does not already
 * state. If this fails to mount for any reason, the site is unchanged.
 */
export default function SceneRoot({ badgeCount }: { badgeCount: number }) {
  const scroll = useJourneyScroll()
  // 'off' on the server too, so nothing is emitted until the real tier is known.
  const tier = useClientValue(detectTier, 'off')

  // 'off' means reduced-motion, lite mode, or no WebGL: render nothing at all.
  if (tier === 'off') return null

  const quality = getQuality(tier)

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
      // Keep the canvas out of the a11y tree and off the print sheet
      data-scene
    >
      <Canvas
        camera={{ fov: 62, near: 0.1, far: 260, position: [0, 0, START_Z] }}
        dpr={[1, quality.maxDpr]}
        gl={{
          antialias: quality.antialias,
          powerPreference: 'high-performance',
          alpha: true,
        }}
        // The scene is decorative: when the tab is hidden, stop rendering.
        frameloop="always"
      >
        <Journey quality={quality} scroll={scroll} badgeCount={badgeCount} />
      </Canvas>

      {/*
       * Readability scrim. Text sits on top of a live particle field, and
       * without this the left column loses contrast wherever the field is
       * dense. Vignette rather than a flat wash so the scene stays visible.
       */}
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_50%,transparent_0%,rgba(7,9,12,0.55)_55%,rgba(7,9,12,0.9)_100%)]" />
    </div>
  )
}
