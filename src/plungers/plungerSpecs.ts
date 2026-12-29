import { Euler, MathUtils, Quaternion, Vector3, type Vector3Tuple } from "three"
import type { Prop } from "@/courses/course"
import type { TreeReach } from "@/tree/useTreeReach"
import { BALL_KINDS, type BallKind } from "./ballKinds"
import { plungerShape } from "./plungerShape"

export const PLUNGER_COUNT = 10

const NEAREST_DROP_BEYOND_TREE = 6.5

const FARTHEST_DROP_BEYOND_TREE = 10.5

const MIN_DROP_HEIGHT = 1.5

const MAX_DROP_HEIGHT = 4

const BALL_BELOW_THE_KNOT = 0.5

const ROOM_DROP_MARGIN = 0.5

const PARKED_AT: Vector3Tuple = [0, -200, 0]

const UNTURNED: Vector3Tuple = [0, 0, 0]

const angles = new Euler()

const turn = new Quaternion()

const offset = new Vector3()

const origin = new Vector3()

const knot = new Vector3()

export type PlungerSpec = {
  ballKind: BallKind
  position: Vector3Tuple
  rotation: Vector3Tuple
  ballPosition: Vector3Tuple
  stuck: boolean
  parked: boolean
}

export function roomPlungerSpecs(count: number, tree: TreeReach): PlungerSpec[] {
  return Array.from({ length: count }, (_, index) => roomPlungerSpec(tree, index))
}

function roomPlungerSpec({ center, radius }: TreeReach, index: number): PlungerSpec {
  const angle = between(0, Math.PI * 2)
  const distance =
    radius + between(NEAREST_DROP_BEYOND_TREE, FARTHEST_DROP_BEYOND_TREE) + ROOM_DROP_MARGIN
  origin.set(
    center[0] + Math.cos(angle) * distance,
    between(MIN_DROP_HEIGHT, MAX_DROP_HEIGHT),
    center[2] + Math.sin(angle) * distance,
  )
  const rotation: Vector3Tuple = [0, between(0, Math.PI * 2), 0]
  return placedSpec(BALL_KINDS[index % BALL_KINDS.length], rotation, false)
}

export function coursePlungerSpecs(props: readonly Prop[]): PlungerSpec[] {
  return props.flatMap((prop) => {
    if (prop.kind !== "plunger") return []
    const rotation: Vector3Tuple = [
      MathUtils.degToRad(prop.rotation[0]),
      MathUtils.degToRad(prop.rotation[1]),
      MathUtils.degToRad(prop.rotation[2]),
    ]
    turnOf(rotation)
    origin.fromArray(prop.position).sub(offset.set(0, 0, plungerShape.middle).applyQuaternion(turn))
    return [placedSpec(prop.ballKind ?? BALL_KINDS[0], rotation, prop.loose !== true)]
  })
}

export function parkedPlungerSpecs(count: number): PlungerSpec[] {
  return Array.from({ length: count }, () => ({
    ballKind: BALL_KINDS[0],
    position: PARKED_AT,
    rotation: UNTURNED,
    ballPosition: PARKED_AT,
    stuck: false,
    parked: true,
  }))
}

function placedSpec(ballKind: BallKind, rotation: Vector3Tuple, stuck: boolean): PlungerSpec {
  turnOf(rotation)
  knot.copy(origin).add(offset.set(0, 0, plungerShape.handleEnd).applyQuaternion(turn))
  return {
    ballKind,
    position: origin.toArray(),
    rotation,
    ballPosition: [knot.x, knot.y - BALL_BELOW_THE_KNOT, knot.z],
    stuck,
    parked: false,
  }
}

function turnOf(rotation: Vector3Tuple) {
  angles.set(rotation[0], rotation[1], rotation[2])
  return turn.setFromEuler(angles)
}

function between(min: number, max: number) {
  return min + Math.random() * (max - min)
}
