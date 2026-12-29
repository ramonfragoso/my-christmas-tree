import { useFrame } from "@react-three/fiber"
import { useRapier } from "@react-three/rapier"
import { useLayoutEffect, useMemo, useRef } from "react"
import { DoubleSide, type InstancedMesh, Matrix4, type Mesh, Quaternion, Vector3 } from "three"
import { GRAVITY } from "@/world/physicsSettings"
import { throwPlan } from "./aimState"

const MAX_DOTS = 80

const STEP_SECONDS = 0.06

const DOT_RADIUS = 0.04

const DOT_SEGMENTS = 8

const RING_INNER_RADIUS = 0.22

const RING_OUTER_RADIUS = 0.3

const RING_SEGMENTS = 32

const RING_LIFT = 0.01

const PATH_COLOR = "#ffffff"

const TOUCHING = 0

const WHOLE_SEGMENT = 1

const STOP_AT_PENETRATION = true

const HIDDEN = new Matrix4().makeScale(0, 0, 0)

const FACING = new Vector3(0, 0, 1)

const previous = new Vector3()

const next = new Vector3()

const segment = new Vector3()

const normal = new Vector3()

const dotMatrix = new Matrix4()

const ringTurn = new Quaternion()

const boxTurn = new Quaternion()

const swept = new Vector3()

const sweptHalf = new Vector3()

export function ThrowPath() {
  const { world, rapier } = useRapier()
  const dots = useRef<InstancedMesh>(null!)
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

  useLayoutEffect(() => hide(dots.current, ring.current), [])

  useFrame(() => {
    if (!throwPlan.active) {
      hide(dots.current, ring.current)
      return
    }
    const { origin, velocity, body, boxHalf } = throwPlan
    const shape = boxHalf ? sweptBox(boxHalf) : null
    const turn = body?.rotation()
    if (turn) boxTurn.set(turn.x, turn.y, turn.z, turn.w)
    const gravity = GRAVITY[1]
    previous.copy(origin)
    let dotCount = 0
    let landed = false
    for (let step = 1; step <= MAX_DOTS && !landed; step++) {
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
          normal.copy(touch.normal1 as Vector3)
          showRing(ring.current, previous.copy(touch.witness1 as Vector3), normal)
          continue
        }
        dots.current.setMatrixAt(dotCount++, dotMatrix.makeTranslation(next.x, next.y, next.z))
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
        showRing(ring.current, previous.addScaledVector(segment, impact.timeOfImpact), normal)
        continue
      }
      dots.current.setMatrixAt(dotCount++, dotMatrix.makeTranslation(next.x, next.y, next.z))
      previous.copy(next)
    }
    if (!landed) ring.current.scale.setScalar(0)
    if (dotCount === 0) dots.current.setMatrixAt(dotCount++, HIDDEN)
    dots.current.count = dotCount
    dots.current.instanceMatrix.needsUpdate = true
  })

  return (
    <>
      <instancedMesh ref={dots} args={[undefined, undefined, MAX_DOTS]} frustumCulled={false}>
        <sphereGeometry args={[DOT_RADIUS, DOT_SEGMENTS, DOT_SEGMENTS]} />
        <meshBasicMaterial color={PATH_COLOR} toneMapped={false} />
      </instancedMesh>
      <mesh ref={ring} frustumCulled={false}>
        <ringGeometry args={[RING_INNER_RADIUS, RING_OUTER_RADIUS, RING_SEGMENTS]} />
        <meshBasicMaterial color={PATH_COLOR} side={DoubleSide} toneMapped={false} />
      </mesh>
    </>
  )
}

function hide(dots: InstancedMesh, ring: Mesh) {
  dots.setMatrixAt(0, HIDDEN)
  dots.count = 1
  dots.instanceMatrix.needsUpdate = true
  ring.scale.setScalar(0)
}

function showRing(ring: Mesh, point: Vector3, surfaceNormal: Vector3) {
  ring.position.copy(point).addScaledVector(surfaceNormal, RING_LIFT)
  ring.quaternion.copy(ringTurn.setFromUnitVectors(FACING, surfaceNormal))
  ring.scale.setScalar(1)
}
