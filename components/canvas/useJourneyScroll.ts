'use client'

import { useEffect, useRef, type RefObject } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/**
 * Shared, mutable scroll state.
 *
 * Deliberately a plain object behind a ref rather than React state: the camera
 * reads this every frame, and routing 60 updates a second through setState
 * would re-render the tree continuously for no benefit. ScrollTrigger is the
 * only writer; the camera rig eases toward this value using its own local ref.
 */
export type ScrollState = {
  /** Raw page progress, 0 at the top and 1 at the bottom. */
  target: number
}

/**
 * Passed down as the ref itself rather than its contents, so consumers always
 * read the latest value without re-rendering. Only ScrollTrigger writes to it;
 * the camera keeps its own easing state.
 */
export type ScrollRef = RefObject<ScrollState>

export function useJourneyScroll(): ScrollRef {
  const scroll = useRef<ScrollState>({ target: 0 })

  useEffect(() => {
    const trigger = ScrollTrigger.create({
      trigger: document.body,
      start: 'top top',
      end: 'bottom bottom',
      // No scrub tween here — we only need the progress number. Easing happens
      // in the render loop so it stays smooth independent of scroll events.
      onUpdate: (self) => {
        scroll.current.target = self.progress
      },
    })

    // Fonts and images settling can change page height after first paint.
    const refresh = () => ScrollTrigger.refresh()
    window.addEventListener('load', refresh)

    return () => {
      window.removeEventListener('load', refresh)
      trigger.kill()
    }
  }, [])

  return scroll
}
