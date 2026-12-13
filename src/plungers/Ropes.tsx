import { useFrame } from "@react-three/fiber"
import { type RefObject, useLayoutEffect, useMemo, useRef } from "react"
import {
  type InstancedMesh,
  Matrix4,
  MeshStandardMaterial,
  type Object3D,
  Quaternion,
  Vector3,
} from "three"
import { fadeNearCamera } from "@/nearFade/nearFade"
import { DRAW_ROPES_PRIORITY, GRAVITY } from "@/world/physicsSettings"
import { ROPE_KNOT } from "./plungerShape"
import { createRopeChain, ROPE_SEGMENTS, stepRopeChain } from "./ropeChain"
import type { PlungerTuning } from "./usePlungerTuning"

const UP = new Vector3(0, 1, 0)

const UNIT_RADIUS = 1

const UNIT_HEIGHT = 1

const ROUND_SIDES = 6

const ROPE_COLOR = "#d8c8a8"

const ROPE_ROUGHNESS = 0.9

const HALFWAY = 0.5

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
  radii: readonly number[]
  tuning: PlungerTuning
}

export function Ropes({ plungers, balls, radii, tuning }: RopesProps) {
  const mesh = useRef<InstancedMesh>(null!)
  const ropes = useMemo(() => radii.map(createRopeChain), [radii])
  const material = useMemo(
    () =>
      fadeNearCamera(new MeshStandardMaterial({ color: ROPE_COLOR, roughness: ROPE_ROUGHNESS })),
    [],
  )
  const count = radii.length * ROPE_SEGMENTS

  useLayoutEffect(() => {
    mesh.current.frustumCulled = false
  }, [])

  useFrame((_, delta) => {
    ropes.forEach((rope, index) => {
      const plunger = plungers.current[index]
      const ball = balls.current[index]
      if (!plunger || !ball) return
      plunger.updateWorldMatrix(true, false)
      ball.updateWorldMatrix(true, false)
      plunger.localToWorld(knot.copy(ROPE_KNOT))
      ball.getWorldPosition(ballAt)
      along.subVectors(knot, ballAt)
      if (along.lengthSq() > 0) ballAt.addScaledVector(along.normalize(), radii[index])
      stepRopeChain(rope, knot, ballAt, GRAVITY[1], delta, tuning)
      rope.points.slice(1).forEach((point, segment) => {
        placeSegment(rope.points[segment], point, tuning.ropeThickness)
        mesh.current.setMatrixAt(index * ROPE_SEGMENTS + segment, matrix)
      })
    })
    mesh.current.instanceMatrix.needsUpdate = true
  }, DRAW_ROPES_PRIORITY)

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]} castShadow>
      <cylinderGeometry args={[UNIT_RADIUS, UNIT_RADIUS, UNIT_HEIGHT, ROUND_SIDES]} />
      <primitive object={material} attach="material" />
    </instancedMesh>
  )
}

function placeSegment(from: Vector3, to: Vector3, thickness: number) {
  along.subVectors(to, from)
  const length = along.length()
  middle.lerpVectors(from, to, HALFWAY)
  turn.setFromUnitVectors(UP, length > 0 ? along.divideScalar(length) : UP)
  matrix.compose(middle, turn, size.set(thickness, length, thickness))
}
