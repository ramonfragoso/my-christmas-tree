import type { Vector3Tuple } from "three"

export const PHYSICS_TIME_STEP = 1 / 60

export const GRAVITY: Vector3Tuple = [0, -9.81, 0]

export const READ_INPUT_PRIORITY = -2

export const INTERACT_PRIORITY = -1.75

export const CARRY_PRIORITY = -1.5

export const PHYSICS_STEP_PRIORITY = -1
