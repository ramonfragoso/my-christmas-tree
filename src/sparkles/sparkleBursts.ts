import { Vector3 } from "three"
import { addSparkle } from "./sparklePool"

const STILL = new Vector3()

const PULLED_IN = 0.34

const DRAG_ALLOWANCE = 1.4

const direction = new Vector3()

const at = new Vector3()

const velocity = new Vector3()

export function sparkleFrom(center: Vector3, width: number, force = 1) {
  randomDirection()
  at.copy(center).addScaledVector(direction, width * 0.45)
  velocity.copy(direction).multiplyScalar(width * between(0.7, 1.7) * force)
  velocity.y += width * 0.5 * force
  addSparkle({
    at,
    velocity,
    size: width * between(0.18, 0.42),
    life: between(0.45, 0.9),
    shape: "glint",
  })
}

export function twinkleOn(center: Vector3, width: number) {
  randomDirection()
  at.copy(center).addScaledVector(direction, width * 0.5)
  addSparkle({
    at,
    velocity: STILL,
    size: width * between(0.2, 0.36),
    life: between(0.5, 0.9),
    shape: "glint",
  })
}

export function pullSparklesIn(center: Vector3, width: number, count: number) {
  for (let index = 0; index < count; index++) {
    randomDirection()
    const reach = width * between(1.1, 1.9)
    at.copy(center).addScaledVector(direction, reach)
    velocity.copy(direction).multiplyScalar((-reach / PULLED_IN) * DRAG_ALLOWANCE)
    addSparkle({
      at,
      velocity,
      size: width * between(0.2, 0.4),
      life: PULLED_IN,
      shape: "glint",
    })
  }
}

export function burstOfSparkles(center: Vector3, width: number, count: number) {
  for (let index = 0; index < count; index++) sparkleFrom(center, width, between(1.2, 2.6))
}

export function glowAround(center: Vector3, size: number, life: number, strength = 1) {
  addSparkle({
    at: center,
    velocity: STILL,
    size,
    life,
    shape: "glow",
    strength,
  })
}

export function ringFrom(center: Vector3, size: number, life: number) {
  addSparkle({
    at: center,
    velocity: STILL,
    size,
    life,
    shape: "ring",
    strength: 0.8,
  })
}

function randomDirection() {
  return direction.randomDirection()
}

function between(least: number, most: number) {
  return least + Math.random() * (most - least)
}
