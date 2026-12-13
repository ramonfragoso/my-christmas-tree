import type { RapierRigidBody } from "@react-three/rapier"
import { MathUtils, Vector3, type Vector3Tuple } from "three"
import type { ButtonPress } from "@/input/inputButton"
import type { OrbitView } from "./orbitView"
import { type PlayerMotion, respawn } from "./playerMotion"

const START_ELEVATION = 0.3

export const DEFAULT_SPAWN_FEET: Vector3Tuple = [0, 0.1, 16]

export const playerSpawn = {
  feet: new Vector3(...DEFAULT_SPAWN_FEET),
  yaw: 0,
  elevation: START_ELEVATION,
}

const playerHold = { frozen: false, placeAtSpawn: false }

export function setPlayerSpawn(feet: Vector3Tuple, yawDegrees: number) {
  playerSpawn.feet.fromArray(feet)
  playerSpawn.yaw = MathUtils.degToRad(yawDegrees)
}

export function placePlayerAtSpawn() {
  playerHold.placeAtSpawn = true
}

export function freezePlayer(frozen: boolean) {
  playerHold.frozen = frozen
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
  if (playerHold.frozen) jump.pressed = false
  return playerHold.frozen
}
