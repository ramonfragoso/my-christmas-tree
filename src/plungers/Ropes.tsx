import { useFrame } from "@react-three/fiber"
import { type RefObject, useEffect, useMemo } from "react"
import {
  CylinderGeometry,
  Matrix4,
  MeshStandardMaterial,
  type Object3D,
  Quaternion,
  Vector3,
} from "three"
import { loading } from "@/loading/loading"
import { fadeNearCamera } from "@/nearFade/nearFade"
import { useKeptInstances } from "@/render/keptInstances"
import { DRAW_ROPES_PRIORITY, GRAVITY } from "@/world/physicsSettings"
import { plungerShape } from "./plungerShape"
import { createRopeChain, ROPE_SEGMENTS, stepRopeChain } from "./ropeChain"
import type { PoolView } from "./usePlungerPool"
import type { PlungerTuning } from "./usePlungerTuning"

const UP = new Vector3(0, 1, 0)

const UNIT_RADIUS = 1

const UNIT_HEIGHT = 1

const ROUND_SIDES = 6

const ROPE_ROUGHNESS = 0.9

const HALFWAY = 0.5

const HIDDEN = new Matrix4().makeScale(0, 0, 0)

const knot = new Vector3()

const ballAt = new Vector3()

const along = new Vector3()

const middle = new Vector3()

const turn = new Quaternion()

const size = new Vector3()

const matrix = new Matrix4()

type RopesProps = {
  plungers: RefObject<(Object3D | null)[]>
  balls: RefObject<(Object3D | null)[]>
  count: number
  ballRadius: number
  tuning: PlungerTuning
  pool: PoolView
}

const look = { made: null as { geometry: CylinderGeometry; material: MeshStandardMaterial } | null }

function ropeLook() {
  look.made ??= {
    geometry: new CylinderGeometry(UNIT_RADIUS, UNIT_RADIUS, UNIT_HEIGHT, ROUND_SIDES),
    material: fadeNearCamera(new MeshStandardMaterial({ roughness: ROPE_ROUGHNESS })),
  }
  return look.made
}

export function Ropes({ plungers, balls, count, ballRadius, tuning, pool }: RopesProps) {
  const ropes = useMemo(() => Array.from({ length: count }, () => createRopeChain()), [count])
  const { geometry, material } = ropeLook()
  const segments = Math.max(count, 1) * ROPE_SEGMENTS

  const [mesh] = useKeptInstances([
    {
      name: "ropes",
      geometry,
      material,
      capacity: segments,
      receiveShadow: false,
    },
  ])

  useEffect(() => {
    material.color.set(tuning.ropeColor)
  }, [material, tuning.ropeColor])

  useFrame((_, delta) => {
    ropes.forEach((rope, index) => {
      const plunger = plungers.current[index]
      const ball = balls.current[index]
      if (!plunger || !ball) return
      if (!pool.isShown(index)) {
        rope.started = false
        for (let segment = 0; segment < ROPE_SEGMENTS; segment++) {
          mesh.setMatrixAt(index * ROPE_SEGMENTS + segment, HIDDEN)
        }
        return
      }
      plunger.updateWorldMatrix(true, false)
      ball.updateWorldMatrix(true, false)
      plunger.localToWorld(knot.copy(plungerShape.ropeKnot))
      ball.getWorldPosition(ballAt)
      along.subVectors(knot, ballAt)
      if (along.lengthSq() > 0) ballAt.addScaledVector(along.normalize(), ballRadius)
      stepRopeChain(rope, knot, ballAt, GRAVITY[1], delta, tuning)
      rope.points.slice(1).forEach((point, segment) => {
        placeRopeSegment(rope.points[segment], point, tuning.ropeThickness, matrix)
        mesh.setMatrixAt(index * ROPE_SEGMENTS + segment, matrix)
      })
    })
    const hiddenWarmUp = count === 0 && loading.stage !== "ready"
    if (hiddenWarmUp) mesh.setMatrixAt(0, HIDDEN)
    mesh.count = hiddenWarmUp ? 1 : count * ROPE_SEGMENTS
    mesh.instanceMatrix.needsUpdate = true
  }, DRAW_ROPES_PRIORITY)

  return null
}

export function placeRopeSegment(from: Vector3, to: Vector3, thickness: number, out: Matrix4) {
  along.subVectors(to, from)
  const length = along.length()
  middle.lerpVectors(from, to, HALFWAY)
  turn.setFromUnitVectors(UP, length > 0 ? along.divideScalar(length) : UP)
  return out.compose(middle, turn, size.set(thickness, length, thickness))
}
