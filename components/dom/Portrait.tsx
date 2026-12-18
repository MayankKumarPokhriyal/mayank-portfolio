'use client'

import Image from 'next/image'
import { useRef } from 'react'
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react'
import { profile } from '@/content/profile'
import { cn } from '@/lib/utils'

/**
 * Hero portrait — a framed print that tilts in 3D under the pointer.
 *
 * Shape is decided by a constraint, not taste: the photo is 584x824, and a
 * circle would have to crop ~29% of its height. A rounded rectangle at the
 * native aspect ratio is the only shape that shows the whole image, so that is
 * what this is.
 *
 * The photo is used untouched — no filter, tint or mask. Earlier attempts to
 * treat away the light studio backdrop all failed (see git history); giving it
 * a border and a real shadow is what makes it read as a deliberate object
 * instead of a pale rectangle floating on a dark page.
 *
 * Depth comes from three layers at different Z: the photo sits back, the inner
 * hairline sits forward, and the corner brackets sit furthest forward. They
 * parallax against each other as the frame rotates, which is what sells it as
 * an object rather than a rotating picture.
 */

/** Maximum rotation in degrees. Past ~10 the photo starts to look distorted. */
const MAX_TILT = 9

const SPRING = { stiffness: 150, damping: 18, mass: 0.6 }

export function Portrait({ className, ...rest }: React.ComponentProps<'div'>) {
  const ref = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()

  // Pointer position within the frame, normalised to -0.5..0.5.
  const px = useMotionValue(0)
  const py = useMotionValue(0)
  // Separate 0..1 value so the glare and lift can fade in without fighting the
  // tilt springs when the pointer leaves.
  const hover = useMotionValue(0)

  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-MAX_TILT, MAX_TILT]), SPRING)
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [MAX_TILT, -MAX_TILT]), SPRING)
  const lift = useSpring(useTransform(hover, [0, 1], [0, 26]), SPRING)
  const glareOpacity = useSpring(useTransform(hover, [0, 1], [0, 0.16]), SPRING)

  // Shadow slides opposite the tilt so the light direction stays consistent.
  const shadowX = useTransform(rotateY, (v) => `${-v * 2.2}px`)
  const shadowY = useTransform(rotateX, (v) => `${18 + v * 2.2}px`)
  const boxShadow = useMotionTemplate`${shadowX} ${shadowY} 48px rgba(0,0,0,0.62)`

  // Glare follows the pointer across the surface.
  const glareX = useTransform(px, [-0.5, 0.5], ['15%', '85%'])
  const glareY = useTransform(py, [-0.5, 0.5], ['15%', '85%'])
  const glare = useMotionTemplate`radial-gradient(42% 42% at ${glareX} ${glareY}, rgba(255,255,255,0.85) 0%, transparent 70%)`

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    // Coarse pointers report a single tap position, which would snap the frame
    // to an angle and leave it there. Touch gets the idle float instead.
    if (reduceMotion || e.pointerType !== 'mouse') return
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    px.set((e.clientX - rect.left) / rect.width - 0.5)
    py.set((e.clientY - rect.top) / rect.height - 0.5)
    hover.set(1)
  }

  function onPointerLeave() {
    px.set(0)
    py.set(0)
    hover.set(0)
  }

  return (
    <div
      ref={ref}
      className={cn('[perspective:1200px]', className)}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      {...rest}
    >
      <motion.div
        style={
          reduceMotion
            ? undefined
            : { rotateX, rotateY, z: lift, boxShadow, transformStyle: 'preserve-3d' }
        }
        // Touch devices get a slow idle float. Device-orientation tilt was the
        // alternative, but iOS requires an explicit permission prompt behind a
        // user gesture, and a permission dialog for a decorative effect is a
        // bad trade.
        animate={reduceMotion ? undefined : { y: [0, -7, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        className={cn(
          'relative aspect-[584/824] w-full overflow-hidden rounded-2xl border border-line-strong bg-surface',
          reduceMotion && 'shadow-[0_18px_48px_rgba(0,0,0,0.62)]',
        )}
      >
        <Image
          src={profile.photoPath}
          alt={profile.name}
          fill
          // Whole image, uncropped — object-contain, never object-cover.
          className="object-contain"
          sizes="(min-width: 1024px) 340px, 160px"
          priority
        />

        {/* Inner hairline, one layer forward — reads as the lip of a mount */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2 rounded-xl border border-white/10"
          style={reduceMotion ? undefined : { transform: 'translateZ(22px)' }}
        />

        {/* Corner brackets, furthest forward so they parallax the most */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={reduceMotion ? undefined : { transform: 'translateZ(42px)' }}
        >
          {[
            'left-3 top-3 border-l border-t',
            'right-3 top-3 border-r border-t',
            'left-3 bottom-3 border-b border-l',
            'right-3 bottom-3 border-b border-r',
          ].map((pos) => (
            <span key={pos} className={cn('absolute size-5 border-signal/70', pos)} />
          ))}
        </div>

        {/* Specular glare tracking the pointer */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 mix-blend-overlay"
          style={reduceMotion ? undefined : { backgroundImage: glare, opacity: glareOpacity }}
        />
      </motion.div>
    </div>
  )
}
