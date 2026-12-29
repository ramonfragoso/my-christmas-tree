import { MathUtils } from "three"
import type { PlungerMachineTuning } from "./usePlungerMachineTuning"

export type IrisMotion = "still" | "opening" | "closing"

export type MachineCycle = {
  running: boolean
  clock: number
  opening: number
  push: number
  motion: IrisMotion
}

type CycleTiming = Pick<PlungerMachineTuning, "openTime" | "closeTime" | "spitSpeed">

const PUSH_STARTS_AT = 0.7

const PUSH_RAMP = 0.12

const STAYS_OPEN_FOR = 0.45

const RETURN_TIME = 0.8

export function createMachineCycle(): MachineCycle {
  return {
    running: false,
    clock: 0,
    opening: 0,
    push: 0,
    motion: "still",
  }
}

export function startCycle(cycle: MachineCycle) {
  cycle.running = true
  cycle.clock = 0
  cycle.opening = 0
  cycle.push = 0
  cycle.motion = "opening"
}

export function advanceCycle(
  cycle: MachineCycle,
  seconds: number,
  stroke: number,
  timing: CycleTiming,
) {
  if (!cycle.running) return
  cycle.clock += seconds
  const pushedAt = pushStart(timing) + PUSH_RAMP / 2 + stroke / timing.spitSpeed
  const closesAt = pushedAt + STAYS_OPEN_FOR
  const shutAt = closesAt + timing.closeTime
  const backAt = pushedAt + RETURN_TIME
  const opened = MathUtils.smoothstep(cycle.clock, 0, timing.openTime)
  cycle.opening = opened - MathUtils.smoothstep(cycle.clock, closesAt, shutAt)
  cycle.motion = irisMotionAt(cycle.clock, timing.openTime, closesAt, shutAt)
  cycle.push =
    cycle.clock < pushedAt
      ? Math.min(travelAt(cycle.clock, timing), stroke)
      : stroke * (1 - MathUtils.smoothstep(cycle.clock, pushedAt, backAt))
  if (cycle.clock < Math.max(shutAt, backAt)) return
  cycle.running = false
  cycle.opening = 0
  cycle.push = 0
  cycle.motion = "still"
}

function irisMotionAt(clock: number, openAt: number, closesAt: number, shutAt: number): IrisMotion {
  if (clock < openAt) return "opening"
  return clock >= closesAt && clock < shutAt ? "closing" : "still"
}

export function travelAt(clock: number, timing: CycleTiming) {
  const since = Math.max(clock - pushStart(timing), 0)
  if (since < PUSH_RAMP) return (timing.spitSpeed * since * since) / (2 * PUSH_RAMP)
  return timing.spitSpeed * (since - PUSH_RAMP / 2)
}

function pushStart({ openTime }: CycleTiming) {
  return openTime * PUSH_STARTS_AT
}
