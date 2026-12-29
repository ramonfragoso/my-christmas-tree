import { MathUtils } from "three"

export type ChargeTiming = { tapTime: number; maxChargeTime: number }

export type SpeedRange = { minSpeed: number; maxSpeed: number }

export function chargeFraction(heldTime: number, { tapTime, maxChargeTime }: ChargeTiming) {
  if (heldTime < tapTime) return 0
  return MathUtils.clamp((heldTime - tapTime) / (maxChargeTime - tapTime), 0, 1)
}

export function secondsToCharge({ tapTime, maxChargeTime }: ChargeTiming) {
  return Math.max(maxChargeTime - tapTime, 0)
}

export function throwSpeed(fraction: number, { minSpeed, maxSpeed }: SpeedRange) {
  return MathUtils.lerp(minSpeed, maxSpeed, fraction)
}
