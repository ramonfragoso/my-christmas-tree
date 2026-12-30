import { useFrame } from "@react-three/fiber"
import { useRapier } from "@react-three/rapier"
import { useEffect, useLayoutEffect, useMemo, useRef } from "react"
import { type Mesh, Quaternion, Vector3 } from "three"
import { GRAVITY } from "@/world/physicsSettings"
import { throwPlan } from "./aimState"
import {
  createArcMaterial,
  createRingMaterial,
  createThrowPathUniforms,
  RING_INNER_RADIUS,
  RING_OUTER_RADIUS,
} from "./throwPathMaterial"
import { createRibbon, layRibbon } from "./throwPathRibbon"
import { useThrowPathTuning } from "./useThrowPathTuning"

const MOST_STEPS = 80

const MOST_POINTS = MOST_STEPS + 1

const STEP_SECONDS = 0.06

const LANDING_BEND = 2

const RING_SEGMENTS = 32

const RING_LIFT = 0.01

const TOUCHING = 0

const WHOLE_SEGMENT = 1

const STOP_AT_PENETRATION = true

const FACING = new Vector3(0, 0, 1)

const previous = new Vector3()

const next = new Vector3()

const segment = new Vector3()

const normal = new Vector3()

const contact = new Vector3()

const landing = new Vector3()

const drop = new Vector3()

const ringTurn = new Quaternion()

const boxTurn = new Quaternion()

const swept = new Vector3()

const sweptHalf = new Vector3()

export function ThrowPath() {
  const { world, rapier } = useRapier()
  const tuning = useThrowPathTuning()
  const uniforms = useMemo(createThrowPathUniforms, [])
  const arcMaterial = useMemo(() => createArcMaterial(uniforms), [uniforms])
  const ringMaterial = useMemo(() => createRingMaterial(uniforms), [uniforms])
  const ribbon = useMemo(() => createRibbon(MOST_POINTS), [])
  const points = useMemo(() => Array.from({ length: MOST_POINTS }, () => new Vector3()), [])
  const arc = useRef<Mesh>(null!)
  const ring = useRef<Mesh>(null!)
  const ray = useMemo(() => new rapier.Ray({ x: 0, y: 0, z: 0 }, { x: 0, y: -1, z: 0 }), [rapier])
  const box = useRef(new rapier.Cuboid(0, 0, 0))

  function sweptBox(half: Vector3) {
    if (!sweptHalf.equals(half)) {
      sweptHalf.copy(half)
      box.current = new rapier.Cuboid(half.x, half.y, half.z)
    }
    return box.current
  }

  useLayoutEffect(() => hide(arc.current, ring.current), [])

  useEffect(() => {
    uniforms.glow.value.set(tuning.glowColor)
    uniforms.core.value.set(tuning.coreColor)
    uniforms.opacity.value = tuning.opacity
    uniforms.width.value = tuning.width
    uniforms.dashLength.value = tuning.dashLength
    uniforms.gapLength.value = tuning.gapLength
    uniforms.flowSpeed.value = tuning.flowSpeed
  }, [uniforms, tuning])

  useEffect(
    () => () => {
      arcMaterial.dispose()
      ringMaterial.dispose()
      ribbon.dispose()
    },
    [arcMaterial, ringMaterial, ribbon],
  )

  useFrame(() => {
    if (!throwPlan.active) {
      hide(arc.current, ring.current)
      return
    }
    const { origin, velocity, body, boxHalf } = throwPlan
    const shape = boxHalf ? sweptBox(boxHalf) : null
    const turn = body?.rotation()
    if (turn) boxTurn.set(turn.x, turn.y, turn.z, turn.w)
    const gravity = GRAVITY[1]
    previous.copy(origin)
    points[0].copy(origin)
    let pointCount = 1
    let landed = false
    for (let step = 1; step <= MOST_STEPS && !landed; step++) {
      const seconds = step * STEP_SECONDS
      next.set(
        origin.x + velocity.x * seconds,
        origin.y + velocity.y * seconds + 0.5 * gravity * seconds * seconds,
        origin.z + velocity.z * seconds,
      )
      if (shape) {
        swept.subVectors(next, previous)
        const touch = world.castShape(
          previous,
          boxTurn,
          swept,
          shape,
          TOUCHING,
          WHOLE_SEGMENT,
          STOP_AT_PENETRATION,
          rapier.QueryFilterFlags.EXCLUDE_SENSORS,
          undefined,
          undefined,
          body ?? undefined,
        )
        if (touch) {
          landed = true
          const stop = points[pointCount++].copy(previous)
          stop.addScaledVector(swept, touch.time_of_impact)
          normal.copy(touch.normal1 as Vector3)
          contact.copy(touch.witness1 as Vector3)
          landing.copy(stop).addScaledVector(normal, -drop.subVectors(stop, contact).dot(normal))
          bendToLanding(points, pointCount, landing)
          showRing(ring.current, landing, normal)
          continue
        }
        points[pointCount++].copy(next)
        previous.copy(next)
        continue
      }
      const length = segment.subVectors(next, previous).length()
      segment.divideScalar(length)
      ray.origin.x = previous.x
      ray.origin.y = previous.y
      ray.origin.z = previous.z
      ray.dir.x = segment.x
      ray.dir.y = segment.y
      ray.dir.z = segment.z
      const impact = world.castRayAndGetNormal(
        ray,
        length,
        false,
        rapier.QueryFilterFlags.EXCLUDE_SENSORS,
        undefined,
        undefined,
        body ?? undefined,
      )
      if (impact) {
        landed = true
        normal.copy(impact.normal as Vector3)
        previous.addScaledVector(segment, impact.timeOfImpact)
        points[pointCount++].copy(previous)
        showRing(ring.current, previous, normal)
        continue
      }
      points[pointCount++].copy(next)
      previous.copy(next)
    }
    if (!landed) ring.current.scale.setScalar(0)
    layRibbon(ribbon, points, pointCount)
    arc.current.scale.setScalar(1)
  })

  return (
    <>
      <mesh ref={arc} geometry={ribbon} material={arcMaterial} frustumCulled={false} />
      <mesh ref={ring} material={ringMaterial} frustumCulled={false}>
        <ringGeometry args={[RING_INNER_RADIUS, RING_OUTER_RADIUS, RING_SEGMENTS]} />
      </mesh>
    </>
  )
}

function hide(arc: Mesh, ring: Mesh) {
  arc.scale.setScalar(0)
  ring.scale.setScalar(0)
}

function bendToLanding(points: Vector3[], count: number, end: Vector3) {
  drop.subVectors(end, points[count - 1])
  for (let index = 1; index < count; index++) {
    points[index].addScaledVector(drop, (index / (count - 1)) ** LANDING_BEND)
  }
}

function showRing(ring: Mesh, point: Vector3, surfaceNormal: Vector3) {
  ring.position.copy(point).addScaledVector(surfaceNormal, RING_LIFT)
  ring.quaternion.copy(ringTurn.setFromUnitVectors(FACING, surfaceNormal))
  ring.scale.setScalar(1)
}
