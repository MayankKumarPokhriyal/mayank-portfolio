import * as THREE from 'three'
import { experience, education } from '@/content/profile'
import { featuredProjects } from '@/content/projects'

/**
 * Geometry of the journey.
 *
 * The five landing-page acts are not five scenes — they are five stations in
 * ONE continuous volume that the camera flies down the -Z axis of. Keeping a
 * single world means no loading seams, no scene swaps, and a camera path that
 * is just a scalar: z = START_Z - progress * DEPTH.
 */

/** Total distance travelled across a full page scroll, in world units. */
export const DEPTH = 220
export const START_Z = 8

/** Where each act sits along the tunnel. Matches the DOM section order. */
export const STATIONS = {
  emergence: 0,
  canyon: -58,
  core: -112,
  constellation: -162,
  vault: -206,
} as const

export const COLORS = {
  signal: new THREE.Color('#3fe0d0'),
  signalDeep: new THREE.Color('#128f88'),
  ember: new THREE.Color('#f0a65c'),
  dim: new THREE.Color('#2a3340'),
}

export function cameraZ(progress: number): number {
  return START_Z - progress * DEPTH
}

/** Deterministic PRNG so the field is identical on server and client. */
function mulberry32(seed: number) {
  return function random() {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export type FieldData = {
  positions: Float32Array
  /** Flat pairs of endpoints for the connection LineSegments. */
  linePositions: Float32Array
}

/**
 * A soft round sprite for the field points.
 *
 * Without this, PointsMaterial draws hard squares, which read as dead pixels
 * or compression artefacts rather than nodes. Generated in a canvas so there
 * is no texture file to load.
 */
export function makePointTexture(): THREE.CanvasTexture {
  const size = 64
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.35, 'rgba(255,255,255,0.55)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

/**
 * The neural field: points scattered through the whole tunnel, plus short
 * edges between near neighbours so it reads as a network rather than dust.
 */
export function buildField(count: number, connections: number): FieldData {
  const rand = mulberry32(20260731)
  const positions = new Float32Array(count * 3)

  for (let i = 0; i < count; i++) {
    // Polar placement keeps density even instead of clumping at the axis.
    const angle = rand() * Math.PI * 2
    const radius = 6 + Math.sqrt(rand()) * 26
    positions[i * 3] = Math.cos(angle) * radius
    positions[i * 3 + 1] = Math.sin(angle) * radius * 0.62
    positions[i * 3 + 2] = START_Z - rand() * (DEPTH + 30)
  }

  // Connect each chosen point to its nearest neighbour within a window of the
  // array. A true kd-tree is overkill here — points are already unordered, so
  // a local window gives visually identical results for a fraction of the work.
  const lines: number[] = []
  const WINDOW = 40
  for (let n = 0; n < connections; n++) {
    const i = Math.floor(rand() * count)
    let best = -1
    let bestDist = Infinity
    for (let k = 1; k <= WINDOW; k++) {
      const j = (i + k) % count
      const dx = positions[i * 3] - positions[j * 3]
      const dy = positions[i * 3 + 1] - positions[j * 3 + 1]
      const dz = positions[i * 3 + 2] - positions[j * 3 + 2]
      const d = dx * dx + dy * dy + dz * dz
      if (d < bestDist) {
        bestDist = d
        best = j
      }
    }
    // Skip pairs that would draw a distractingly long strut across the tunnel.
    if (best < 0 || bestDist > 400) continue
    lines.push(
      positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2],
      positions[best * 3], positions[best * 3 + 1], positions[best * 3 + 2],
    )
  }

  return { positions, linePositions: new Float32Array(lines) }
}

/** Canyon wall blocks — the career timeline, extruded. */
export type CanyonBlock = {
  position: [number, number, number]
  scale: [number, number, number]
  /** Marker blocks glow; filler blocks do not. */
  marker: boolean
}

export function buildCanyon(): CanyonBlock[] {
  const rand = mulberry32(4711)
  const blocks: CanyonBlock[] = []
  const zStart = STATIONS.canyon + 26
  const zEnd = STATIONS.canyon - 26

  // Filler ridges on both walls
  for (const side of [-1, 1]) {
    for (let i = 0; i < 34; i++) {
      const t = i / 33
      const z = zStart + (zEnd - zStart) * t
      const h = 6 + rand() * 16
      blocks.push({
        position: [side * (11 + rand() * 3), -10 + h / 2, z],
        scale: [1.6 + rand() * 2.4, h, 1.6 + rand() * 2.4],
        marker: false,
      })
    }
  }

  // One tall lit pillar per real career milestone, newest nearest the camera
  const milestones = [...experience, ...education]
  milestones.forEach((_, i) => {
    const t = i / Math.max(1, milestones.length - 1)
    const z = zStart - 6 + (zEnd - zStart + 12) * t
    const side = i % 2 === 0 ? -1 : 1
    blocks.push({ position: [side * 9.5, -1, z], scale: [2.4, 20, 2.4], marker: true })
  })

  return blocks
}

/** Project nodes — one glowing point per featured project. */
export function buildConstellation() {
  const rand = mulberry32(90210)
  return featuredProjects.map((project, i) => {
    const angle = (i / featuredProjects.length) * Math.PI * 2 + 0.4
    const radius = 7 + rand() * 5
    return {
      repo: project.repo,
      title: project.title,
      position: [
        Math.cos(angle) * radius,
        Math.sin(angle) * radius * 0.7,
        STATIONS.constellation + (rand() - 0.5) * 22,
      ] as [number, number, number],
      scale: 0.75 + rand() * 0.5,
    }
  })
}

/** Credential wall — a lit grid standing at the end of the tunnel. */
export function buildVault(count: number) {
  const cols = 5
  const rows = Math.ceil(count / cols)
  const cells: { position: [number, number, number]; delay: number }[] = []
  for (let i = 0; i < count; i++) {
    const col = i % cols
    const row = Math.floor(i / cols)
    cells.push({
      position: [(col - (cols - 1) / 2) * 4.4, ((rows - 1) / 2 - row) * 4.4, STATIONS.vault],
      delay: i * 0.045,
    })
  }
  return cells
}
