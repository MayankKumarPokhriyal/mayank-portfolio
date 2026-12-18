'use client'

import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { SceneQuality } from '@/lib/perf'
import type { ScrollRef } from './useJourneyScroll'
import {
  COLORS,
  STATIONS,
  buildCanyon,
  buildConstellation,
  buildField,
  buildVault,
  cameraZ,
  makePointTexture,
  type CanyonBlock,
} from './world'

/** Smoothing factor for camera follow — low enough to feel like inertia. */
const EASE = 0.075

function damp(current: number, target: number, factor: number, delta: number) {
  // Frame-rate independent lerp: the same feel at 60fps and 144fps.
  return THREE.MathUtils.lerp(current, target, 1 - Math.pow(1 - factor, delta * 60))
}

/** Points + edges spanning the whole tunnel. */
function NeuralField({ quality, scroll }: { quality: SceneQuality; scroll: ScrollRef }) {
  const points = useRef<THREE.Points>(null)
  const lines = useRef<THREE.LineSegments>(null)

  const field = useMemo(
    () => buildField(quality.particles, quality.connections),
    [quality.particles, quality.connections],
  )

  const sprite = useMemo(() => makePointTexture(), [])
  useEffect(() => () => sprite.dispose(), [sprite])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    // A slow counter-rotation gives parallax against the camera's straight run,
    // which is what stops the tunnel from feeling like a static corridor.
    if (points.current) points.current.rotation.z = t * 0.012
    if (lines.current) {
      lines.current.rotation.z = t * 0.012
      const mat = lines.current.material as THREE.LineBasicMaterial
      // Edges brighten toward the middle of the page, then settle. Capped low:
      // this sits directly behind body copy and legibility wins over spectacle.
      mat.opacity = 0.03 + Math.sin(scroll.current.target * Math.PI) * 0.055
    }
  })

  return (
    <group>
      <points ref={points} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[field.positions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.42}
          sizeAttenuation
          map={sprite}
          alphaMap={sprite}
          color={COLORS.signal}
          transparent
          opacity={0.5}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {field.linePositions.length > 0 && (
        <lineSegments ref={lines} frustumCulled={false}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[field.linePositions, 3]} />
          </bufferGeometry>
          <lineBasicMaterial
            color={COLORS.signalDeep}
            transparent
            opacity={0.06}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </lineSegments>
      )}
    </group>
  )
}

/**
 * Writes static instance transforms once, on mount.
 *
 * Instance matrices never change here, so they belong in an onUpdate callback
 * rather than useFrame — writing 100+ matrices every frame for a wall that
 * never moves is pure waste.
 */
function writeInstances(mesh: THREE.InstancedMesh, blocks: CanyonBlock[]) {
  const dummy = new THREE.Object3D()
  blocks.forEach((b, i) => {
    dummy.position.set(...b.position)
    dummy.scale.set(...b.scale)
    dummy.updateMatrix()
    mesh.setMatrixAt(i, dummy.matrix)
  })
  mesh.instanceMatrix.needsUpdate = true
}

/** Act 2 — the career canyon. */
function Canyon() {
  const blocks = useMemo(() => buildCanyon(), [])
  const fillBlocks = useMemo(() => blocks.filter((b) => !b.marker), [blocks])
  const markerBlocks = useMemo(() => blocks.filter((b) => b.marker), [blocks])

  return (
    <group>
      <instancedMesh
        key={`fill-${fillBlocks.length}`}
        args={[undefined, undefined, fillBlocks.length]}
        frustumCulled={false}
        onUpdate={(self) => writeInstances(self, fillBlocks)}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color={COLORS.dim} wireframe transparent opacity={0.3} />
      </instancedMesh>

      <instancedMesh
        key={`marker-${markerBlocks.length}`}
        args={[undefined, undefined, markerBlocks.length]}
        frustumCulled={false}
        onUpdate={(self) => writeInstances(self, markerBlocks)}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial
          color={COLORS.signal}
          transparent
          opacity={0.16}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </instancedMesh>
    </group>
  )
}

/** Act 3 — the model core. */
function Core() {
  const mesh = useRef<THREE.Mesh>(null)

  useFrame((state, delta) => {
    if (!mesh.current) return
    mesh.current.rotation.y += delta * 0.14
    mesh.current.rotation.x += delta * 0.05
    const pulse = 1 + Math.sin(state.clock.elapsedTime * 1.1) * 0.03
    mesh.current.scale.setScalar(pulse * 6)
  })

  return (
    <mesh ref={mesh} position={[0, 0, STATIONS.core]}>
      <icosahedronGeometry args={[1, 2]} />
      <meshBasicMaterial color={COLORS.signal} wireframe transparent opacity={0.16} />
    </mesh>
  )
}

/** Act 4 — one glowing node per featured project. */
function Constellation() {
  const group = useRef<THREE.Group>(null)
  const nodes = useMemo(() => buildConstellation(), [])

  useFrame((state) => {
    if (!group.current) return
    const t = state.clock.elapsedTime
    group.current.children.forEach((child, i) => {
      // Each node breathes on its own phase so the cluster never pulses in unison.
      const s = nodes[i].scale * (1 + Math.sin(t * 0.9 + i * 1.7) * 0.14)
      child.scale.setScalar(s)
    })
    group.current.rotation.z = Math.sin(t * 0.08) * 0.12
  })

  return (
    <group ref={group}>
      {nodes.map((node) => (
        <mesh key={node.repo} position={node.position}>
          <octahedronGeometry args={[1, 0]} />
          <meshBasicMaterial
            color={COLORS.signal}
            wireframe
            transparent
            opacity={0.42}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  )
}

/** Act 5 — the credential wall closing off the tunnel. */
function Vault({ count }: { count: number }) {
  const group = useRef<THREE.Group>(null)

  const cells = useMemo(() => buildVault(count), [count])

  useFrame((state) => {
    if (!group.current) return
    const t = state.clock.elapsedTime
    group.current.children.forEach((child, i) => {
      const mat = (child as THREE.Mesh).material as THREE.MeshBasicMaterial
      mat.opacity = 0.11 + Math.sin(t * 1.4 + i * 0.55) * 0.07
    })
  })

  return (
    <group ref={group}>
      {cells.map((cell, i) => (
        <mesh key={i} position={cell.position}>
          <planeGeometry args={[3.4, 3.4]} />
          <meshBasicMaterial
            color={COLORS.signal}
            transparent
            opacity={0.13}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}
    </group>
  )
}

/** Drives the camera down the tunnel from the shared scroll state. */
function CameraRig({ scroll }: { scroll: ScrollRef }) {
  const { camera } = useThree()
  const pointer = useRef({ x: 0, y: 0 })
  // Owned here rather than shared: the rig is the only thing that needs the
  // eased value, and a local ref keeps the shared scroll state read-only.
  const smoothed = useRef(0)

  useFrame((state, delta) => {
    smoothed.current = damp(smoothed.current, scroll.current.target, EASE, delta)

    // Pointer parallax: a few degrees of drift, enough to feel alive and
    // little enough that it never fights the scroll for control.
    pointer.current.x = damp(pointer.current.x, state.pointer.x, 0.05, delta)
    pointer.current.y = damp(pointer.current.y, state.pointer.y, 0.05, delta)

    camera.position.set(
      pointer.current.x * 2.2,
      pointer.current.y * 1.4,
      cameraZ(smoothed.current),
    )
    camera.lookAt(pointer.current.x * 0.6, pointer.current.y * 0.4, camera.position.z - 20)
  })

  return null
}

export function Journey({
  quality,
  scroll,
  badgeCount,
}: {
  quality: SceneQuality
  scroll: ScrollRef
  badgeCount: number
}) {
  return (
    <>
      {/* Fog hides the far end of the tunnel so nothing ever pops into being */}
      <fog attach="fog" args={['#07090c', 22, 82]} />
      <CameraRig scroll={scroll} />
      <NeuralField quality={quality} scroll={scroll} />
      <Canyon />
      <Core />
      <Constellation />
      <Vault count={Math.min(badgeCount, 25)} />
    </>
  )
}
