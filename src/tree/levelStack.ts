import type { Vector3Tuple } from "three"

export type LevelPlacement = { y: number; scale: Vector3Tuple; turn: number }

export const LEVEL_COUNT = 6

const LEVEL_SHRINK = 0.867

const LEVEL_RISE_DIVISOR = 2.4

const LEVEL_SQUASH = 0.854

const LEVEL_TURN_STEP = 0.618034

const FULL_TURN = Math.PI * 2

type Stacking = { levelHeight: number; spacing: number }

export function stackLevels(count: number, { levelHeight, spacing }: Stacking) {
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

function turnOf(index: number) {
  return ((index * LEVEL_TURN_STEP) % 1) * FULL_TURN
}
