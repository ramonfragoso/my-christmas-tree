import type { RapierCollider, RapierRigidBody } from "@react-three/rapier"
import { MathUtils, Vector3, type Vector3Tuple } from "three"
import type { ButtonPress } from "@/input/inputButton"
import type { OrbitView } from "./orbitView"
import { letGoOfLedge, type PlayerMotion, respawn } from "./playerMotion"

const START_ELEVATION = 0.3

export const DEFAULT_SPAWN_FEET: Vector3Tuple = [0, 0.1, 24]

export const DEFAULT_FALL_LIMIT = 20

export const playerSpawn = {
  feet: new Vector3(...DEFAULT_SPAWN_FEET),
  yaw: 0,
  elevation: START_ELEVATION,
  fallLimit: DEFAULT_FALL_LIMIT,
}

const PUSH_OUT_PASSES = 4

const TOUCHING = 0

const CLEARANCE = 0.02

const WAKE_UP = true

const playerHold = {
  frozen: false,
  still: false,
  placeAtSpawn: false,
  dropFromLedge: false,
  faceSpawn: true,
  posedYaw: null as number | null,
  pushOutOf: [] as readonly RapierCollider[],
}

const pushedTo = new Vector3()

const capsuleAt = new Vector3()

const shift = new Vector3()

export function setPlayerSpawn(
  feet: Vector3Tuple,
  yawDegrees: number,
  fallLimit = DEFAULT_FALL_LIMIT,
) {
  playerSpawn.feet.fromArray(feet)
  playerSpawn.yaw = MathUtils.degToRad(yawDegrees)
  playerSpawn.fallLimit = fallLimit
}

export function placePlayerAtSpawn() {
  playerHold.placeAtSpawn = true
  playerHold.faceSpawn = true
}

export function posePlayer(yaw: number | null) {
  playerHold.posedYaw = yaw
}

export function takeHeldFacing() {
  if (playerHold.posedYaw !== null) return playerHold.posedYaw
  if (!playerHold.faceSpawn) return null
  playerHold.faceSpawn = false
  return playerSpawn.yaw
}

export function dropPlayerFromLedge() {
  playerHold.dropFromLedge = true
}

export function pushPlayerOutOf(colliders: readonly RapierCollider[]) {
  playerHold.pushOutOf = colliders
}

export function freezePlayer(frozen: boolean) {
  playerHold.frozen = frozen
}

export function holdPlayerStill(still: boolean) {
  playerHold.still = still
}

export function isPlayerHeldStill() {
  return playerHold.still
}

export function isPlayerFrozen() {
  return playerHold.frozen
}

export function holdPlayer(
  body: RapierRigidBody,
  motion: PlayerMotion,
  view: OrbitView,
  jump: ButtonPress,
) {
  if (playerHold.placeAtSpawn) {
    playerHold.placeAtSpawn = false
    respawn(motion, body, playerSpawn.feet)
    view.yaw = playerSpawn.yaw
    view.elevation = playerSpawn.elevation
    jump.pressed = false
  }
  if (playerHold.dropFromLedge) {
    playerHold.dropFromLedge = false
    letGoOfLedge(motion)
  }
  if (playerHold.pushOutOf.length > 0) {
    pushOut(body, playerHold.pushOutOf)
    playerHold.pushOutOf = []
  }
  if (playerHold.posedYaw !== null) motion.grounded = true
  const held = playerHold.frozen || playerHold.still
  if (held) jump.pressed = false
  return held
}

function pushOut(body: RapierRigidBody, colliders: readonly RapierCollider[]) {
  const capsule = body.collider(0)
  const shape = capsule.shape
  const capsuleTurn = capsule.rotation()
  shift.copy(capsule.translation() as Vector3).sub(body.translation() as Vector3)
  pushedTo.copy(body.translation() as Vector3)
  for (let pass = 0; pass < PUSH_OUT_PASSES; pass++) {
    let moved = false
    for (const collider of colliders) {
      if (!collider.isValid()) continue
      capsuleAt.addVectors(pushedTo, shift)
      const contact = collider.contactShape(shape, capsuleAt, capsuleTurn, TOUCHING)
      if (!contact || contact.distance >= 0) continue
      pushedTo.addScaledVector(contact.normal1 as Vector3, CLEARANCE - contact.distance)
      moved = true
    }
    if (!moved) break
  }
  body.setTranslation(pushedTo, WAKE_UP)
  body.setNextKinematicTranslation(pushedTo)
}
