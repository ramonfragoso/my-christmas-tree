export type LevelPlacement = { y: number; scale: number; turn: number }

const LEVEL_SHRINK = 0.85

const LEVEL_RISE_DIVISOR = 2.3

export function stackLevels(count: number, levelHeight: number, turnOf: (index: number) => number) {
  const placements: LevelPlacement[] = []
  let top = 0
  for (let index = 0; index < count; index++) {
    const scale = LEVEL_SHRINK ** index
    const rise = (levelHeight / LEVEL_RISE_DIVISOR) * scale
    placements.push({ y: top + rise / 2, scale, turn: turnOf(index) })
    top += rise
  }
  return { placements, height: top }
}
