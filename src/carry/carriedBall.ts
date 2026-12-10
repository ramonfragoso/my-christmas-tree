import { Vector3 } from "three"

const NO_BALL = 0

export const carriedBall = {
  radius: NO_BALL,
  shown: false,
  center: new Vector3(),
  letGoPoint: new Vector3(),
}

export function startCarrying(radius: number) {
  carriedBall.radius = radius
  carriedBall.shown = false
}

export function stopCarrying() {
  carriedBall.radius = NO_BALL
  carriedBall.shown = false
}

export function isCarrying() {
  return carriedBall.radius > NO_BALL
}
