import { MathUtils, Vector3 } from "three"
import { GRAVITY } from "@/world/physicsSettings"
import { type Hinge, swungAt } from "./hinge"
import type { ToppleTuning } from "./useToppleTuning"

export type ToppleMotion = {
  hinge: Hinge
  middle: Vector3
  reach: number
  angle: number
  spin: number
  landings: number
  settled: boolean
}

export type ToppleStep = "none" | "first landing" | "landing"

const ROD_INERTIA = 4 / 3

const SHORTEST_REACH = 0.5

const MOST_LANDINGS = 8

const LEAST_PULL_SHARE = 0.1

const NUDGE = 1e-3

const swung = new Vector3()

const nudged = new Vector3()

const toward = new Vector3()

export function createToppleMotion(hinge: Hinge, middle: Vector3): ToppleMotion {
  toward.subVectors(middle, hinge.through)
  toward.addScaledVector(hinge.axis, -toward.dot(hinge.axis))
  return {
    hinge,
    middle: middle.clone(),
    reach: Math.max(toward.length(), SHORTEST_REACH),
    angle: 0,
    spin: 0,
    landings: 0,
    settled: false,
  }
}

export function startFalling(motion: ToppleMotion, tuning: ToppleTuning) {
  motion.spin = MathUtils.degToRad(tuning.pushSpeed)
}

export function stepToppleMotion(
  motion: ToppleMotion,
  seconds: number,
  tuning: ToppleTuning,
): ToppleStep {
  if (motion.settled) return "none"
  motion.spin += pullAt(motion, motion.angle, tuning) * seconds
  motion.angle += motion.spin * seconds
  const end = motion.hinge.angle
  if (motion.angle < 0) {
    motion.angle = 0
    motion.spin = Math.max(motion.spin, 0)
  }
  if (motion.angle < end) return "none"
  motion.angle = end
  motion.landings += 1
  motion.spin = -motion.spin * tuning.bounceKeep
  const pull = Math.max(pullAt(motion, end, tuning), fallbackPull(motion, tuning))
  const lift = (motion.spin * motion.spin) / (2 * pull)
  if (lift < MathUtils.degToRad(tuning.restAngle) || motion.landings >= MOST_LANDINGS) {
    motion.spin = 0
    motion.settled = true
  }
  return motion.landings === 1 ? "first landing" : "landing"
}

function pullAt(motion: ToppleMotion, angle: number, tuning: ToppleTuning) {
  const height = swungAt(motion.hinge, angle, motion.middle, swung).y
  const nudgedHeight = swungAt(motion.hinge, angle + NUDGE, motion.middle, nudged).y
  const drop = (height - nudgedHeight) / NUDGE
  const gravity = -GRAVITY[1] * tuning.gravityScale
  return Math.max((gravity * drop) / (ROD_INERTIA * motion.reach * motion.reach), 0)
}

function fallbackPull(motion: ToppleMotion, tuning: ToppleTuning) {
  const gravity = -GRAVITY[1] * tuning.gravityScale
  return (LEAST_PULL_SHARE * gravity) / (ROD_INERTIA * motion.reach)
}
