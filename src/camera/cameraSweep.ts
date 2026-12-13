import type { RapierCollider } from "@react-three/rapier"
import { Vector3 } from "three"
import { isCameraWall, isSolidToCamera, type PhysicsWorld, type Rapier } from "@/world/sceneQueries"
import { keepUp } from "./followDamping"

const TOUCHING = 0

const STOP_AT_PENETRATION = false

const UNTURNED = {
  x: 0,
  y: 0,
  z: 0,
  w: 1,
}

const SHORTEST_SWEEP = 0.001

const BACK_IN_PLACE = 0.01

const RUNNING_THROUGH_SPEED = 1

const SECONDS_TO_CLEAR_A_WALL = 0.5

const direction = new Vector3()

export type CameraSweep = ReturnType<typeof createCameraSweep>

type Blocks = (collider: RapierCollider) => boolean

export function createCameraSweep(rapier: Rapier, radius: number) {
  return {
    probe: new rapier.Ball(radius),
    filter: rapier.QueryFilterFlags.ONLY_FIXED,
    reach: Infinity,
    ignoresWallsFor: 0,
  }
}

export function passThroughWalls(
  sweep: CameraSweep,
  head: Vector3,
  speed: number,
  world: PhysicsWorld,
  delta: number,
) {
  sweep.ignoresWallsFor = Math.max(sweep.ignoresWallsFor - delta, 0)
  if (speed < RUNNING_THROUGH_SPEED) return
  const wall = world.intersectionWithShape(
    head,
    UNTURNED,
    sweep.probe,
    sweep.filter,
    undefined,
    undefined,
    undefined,
    isCameraWall,
  )
  if (wall) sweep.ignoresWallsFor = SECONDS_TO_CLEAR_A_WALL
}

export function keepCameraClear(
  camera: Vector3,
  head: Vector3,
  sweep: CameraSweep,
  world: PhysicsWorld,
  returnTime: number,
  delta: number,
) {
  direction.subVectors(camera, head)
  const wanted = direction.length()
  if (wanted < SHORTEST_SWEEP) return
  direction.divideScalar(wanted)
  const blocks = sweep.ignoresWallsFor > 0 ? isSolidToCamera : blocksCamera
  const free = freeReach(head, wanted, sweep, world, blocks)
  sweep.reach = easeReach(sweep.reach, free, wanted, keepUp(returnTime, delta))
  if (sweep.reach < wanted) camera.copy(head).addScaledVector(direction, sweep.reach)
}

function blocksCamera(collider: RapierCollider) {
  return isSolidToCamera(collider) || isCameraWall(collider)
}

function freeReach(
  head: Vector3,
  wanted: number,
  sweep: CameraSweep,
  world: PhysicsWorld,
  blocks: Blocks,
) {
  const hit = world.castShape(
    head,
    UNTURNED,
    direction,
    sweep.probe,
    TOUCHING,
    wanted,
    STOP_AT_PENETRATION,
    sweep.filter,
    undefined,
    undefined,
    undefined,
    blocks,
  )
  return hit ? hit.time_of_impact : wanted
}

function easeReach(reach: number, free: number, wanted: number, share: number) {
  if (free < wanted && free <= reach) return free
  if (reach >= wanted - BACK_IN_PLACE) return free < wanted ? free : Infinity
  return reach + (free - reach) * share
}
