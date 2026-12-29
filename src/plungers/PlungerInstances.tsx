import { useFrame } from "@react-three/fiber"
import { type RefObject, useLayoutEffect, useMemo, useRef } from "react"
import { type InstancedMesh, Matrix4, type Object3D, Vector3 } from "three"
import { loading } from "@/loading/loading"
import { DRAW_PROPS_PRIORITY } from "@/world/physicsSettings"
import { BALL_KINDS, type BallKind } from "./ballKinds"
import type { PlungerSpec } from "./plungerSpecs"
import { plungerShape } from "./plungerShape"
import type { PoolView } from "./usePlungerPool"
import type { PlungerLooks } from "./usePlungerLooks"

type PlungerInstancesProps = {
  looks: PlungerLooks
  specs: readonly PlungerSpec[]
  shown: RefObject<(Object3D | null)[]>
  balls: RefObject<(Object3D | null)[]>
  ballRadius: number
  pool: PoolView
}

const CAPACITY_STEP = 32

const HIDDEN = new Matrix4().makeScale(0, 0, 0)

const matrix = new Matrix4()

const size = new Vector3()

export function PlungerInstances({
  looks,
  specs,
  shown,
  balls,
  ballRadius,
  pool,
}: PlungerInstancesProps) {
  const cups = useRef<InstancedMesh>(null!)
  const handles = useRef<InstancedMesh>(null!)
  const ballMeshes = useRef<Partial<Record<BallKind, InstancedMesh | null>>>({})
  const capacities = useMemo(() => capacitiesByKind(specs), [specs])
  const refilled = useMemo(() => specs.some(({ parked }) => parked), [specs])
  const drawnBalls = useMemo(() => countsByKind(), [])
  const capacity = capacityFor(specs.length)

  useLayoutEffect(() => {
    cups.current.frustumCulled = false
    handles.current.frustumCulled = false
    for (const mesh of Object.values(ballMeshes.current)) if (mesh) mesh.frustumCulled = false
  }, [capacity, capacities])

  useFrame(() => {
    const keepsPipeline = refilled || loading.stage !== "ready"
    let drawn = 0
    for (const kind of BALL_KINDS) drawnBalls[kind] = 0
    specs.forEach((_, index) => {
      const plunger = shown.current[index]
      const ball = balls.current[index]
      if (!plunger || !ball || !pool.isShown(index)) return
      plunger.updateWorldMatrix(true, false)
      matrix.copy(plunger.matrixWorld).scale(size.setScalar(plungerShape.modelScale))
      cups.current.setMatrixAt(drawn, matrix)
      handles.current.setMatrixAt(drawn, matrix)
      drawn += 1
      const kind = pool.kindOf(index)
      ball.updateWorldMatrix(true, false)
      matrix.copy(ball.matrixWorld).scale(size.setScalar(ballRadius))
      ballMeshes.current[kind]?.setMatrixAt(drawnBalls[kind], matrix)
      drawnBalls[kind] += 1
    })
    finish(cups.current, drawn, keepsPipeline)
    finish(handles.current, drawn, keepsPipeline)
    for (const kind of BALL_KINDS) {
      const mesh = ballMeshes.current[kind]
      if (mesh) finish(mesh, drawnBalls[kind], keepsPipeline)
    }
  }, DRAW_PROPS_PRIORITY)

  return (
    <>
      <instancedMesh
        key={`cups:${capacity}`}
        ref={cups}
        args={[looks.cup.geometry, looks.cup.material, capacity]}
        dispose={null}
        castShadow
        receiveShadow
      />
      <instancedMesh
        key={`handles:${capacity}`}
        ref={handles}
        args={[looks.handle.geometry, looks.handle.material, capacity]}
        dispose={null}
        castShadow
        receiveShadow
      />
      {BALL_KINDS.map((kind) => (
        <instancedMesh
          key={`${kind}:${capacities[kind]}`}
          ref={(mesh) => {
            ballMeshes.current[kind] = mesh
          }}
          args={[looks.ball, looks.balls[kind], capacities[kind]]}
          dispose={null}
          castShadow
          receiveShadow
        />
      ))}
    </>
  )
}

function finish(mesh: InstancedMesh, count: number, keepsPipeline: boolean) {
  const holdsPlace = keepsPipeline && count === 0
  if (holdsPlace) mesh.setMatrixAt(0, HIDDEN)
  mesh.count = holdsPlace ? 1 : count
  mesh.instanceMatrix.needsUpdate = true
}

function capacityFor(count: number) {
  return Math.max(CAPACITY_STEP, Math.ceil(count / CAPACITY_STEP) * CAPACITY_STEP)
}

function capacitiesByKind(specs: readonly PlungerSpec[]) {
  const counts = countsByKind()
  for (const { ballKind, parked } of specs) {
    if (parked) for (const kind of BALL_KINDS) counts[kind] += 1
    else counts[ballKind] += 1
  }
  for (const kind of BALL_KINDS) counts[kind] = capacityFor(counts[kind])
  return counts
}

function countsByKind() {
  return Object.fromEntries(BALL_KINDS.map((kind) => [kind, 0])) as Record<BallKind, number>
}
