import type { Vector3, Vector3Tuple } from "three"

export const EMBER_POSITION: Vector3Tuple = [-5, 3, -1]

const HALF_TURN = Math.PI

const EMBER_DEPTH_RATE = 0.8

const DEPTH_SWAY_SHARE = 0.5

export type Sway = { range: number; speed: number }

export function swayFire(position: Vector3, rest: Vector3Tuple, seconds: number, sway: Sway) {
  const phase = seconds * sway.speed
  position.set(
    rest[0],
    rest[1] + Math.sin(phase) * sway.range,
    Math.cos(phase) * sway.range * DEPTH_SWAY_SHARE,
  )
}

export function swayEmber(position: Vector3, seconds: number, sway: Sway) {
  const phase = seconds * sway.speed
  position.set(
    EMBER_POSITION[0],
    EMBER_POSITION[1] + Math.sin(phase + HALF_TURN) * sway.range,
    Math.cos(phase * EMBER_DEPTH_RATE) * sway.range * DEPTH_SWAY_SHARE,
  )
}
