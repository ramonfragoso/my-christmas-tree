import { MathUtils } from "three"

const NO_LANDING = 0

const SMALLEST_RANGE = 0.01

export type LandingRange = { smallestDrop: number; fullDrop: number }

export function landingStrength(drop: number, { smallestDrop, fullDrop }: LandingRange) {
  if (drop <= smallestDrop) return NO_LANDING
  return MathUtils.clamp(
    (drop - smallestDrop) / Math.max(fullDrop - smallestDrop, SMALLEST_RANGE),
    0,
    1,
  )
}
