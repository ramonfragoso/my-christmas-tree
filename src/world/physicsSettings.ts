import type { Vector3Tuple } from "three"

export const PHYSICS_TIME_STEP = 1 / 60

export const GRAVITY: Vector3Tuple = [0, -9.81, 0]

export const READ_TOUCH_PRIORITY = -2.5

export const READ_INPUT_PRIORITY = -2

export const FIRST_ACTION_PRIORITY = -1.9

export const INTERACT_PRIORITY = -1.75

export const CARRY_PRIORITY = -1.5

export const PHYSICS_STEP_PRIORITY = -1

export const PLAYER_FACING_PRIORITY = -0.75

export const PLAYER_ANIMATION_PRIORITY = -0.5

export const SHOW_CARRIED_PLUNGER_PRIORITY = -0.25

export const RECORD_TRAIL_PRIORITY = -0.22

export const DRAW_ROPES_PRIORITY = -0.2

export const DRAW_PROPS_PRIORITY = -0.15
