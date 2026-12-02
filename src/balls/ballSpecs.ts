import { Color, type Vector3Tuple } from "three"

export const BALL_COUNT = 10

const MIN_RADIUS = 0.15

const MAX_RADIUS = 0.5

const MIN_DROP_DISTANCE = 1.5

const MAX_DROP_DISTANCE = 4

const MIN_DROP_HEIGHT = 2

const MAX_DROP_HEIGHT = 6

const COLOR_SATURATION = 0.75

const COLOR_LIGHTNESS = 0.55

export type BallSpec = {
  radius: number
  color: Color
  position: Vector3Tuple
}

export function makeBallSpecs(count: number): BallSpec[] {
  return Array.from({ length: count }, makeBallSpec)
}

function makeBallSpec(): BallSpec {
  const angle = between(0, Math.PI * 2)
  const distance = between(MIN_DROP_DISTANCE, MAX_DROP_DISTANCE)
  return {
    radius: between(MIN_RADIUS, MAX_RADIUS),
    color: new Color().setHSL(Math.random(), COLOR_SATURATION, COLOR_LIGHTNESS),
    position: [
      Math.cos(angle) * distance,
      between(MIN_DROP_HEIGHT, MAX_DROP_HEIGHT),
      Math.sin(angle) * distance,
    ],
  }
}

function between(min: number, max: number) {
  return min + Math.random() * (max - min)
}
