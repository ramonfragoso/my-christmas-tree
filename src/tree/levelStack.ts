import type { Vector3Tuple } from "three"

export type LevelPlacement = { y: number; scale: Vector3Tuple; turn: number }

const LEVEL_SHRINK = 0.867

const LEVEL_RISE_DIVISOR = 2.4

const LEVEL_SQUASH = 0.854

type Stacking = { levelHeight: number; spacing: number; turnOf: (index: number) => number }

export function stackLevels(count: number, { levelHeight, spacing, turnOf }: Stacking) {
  const placements: LevelPlacement[] = []
  let top = 0
  for (let index = 0; index < count; index++) {
    const size = LEVEL_SHRINK ** index
    const rise = ((levelHeight * LEVEL_SQUASH * spacing) / LEVEL_RISE_DIVISOR) * size
    placements.push({ y: top, scale: [size, size * LEVEL_SQUASH, size], turn: turnOf(index) })
    top += rise
  }
  return { placements, height: top }
}
