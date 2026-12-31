import { GRAPHICS_LEVELS } from "./graphicsLevels"

export type FittedOn = { gpu: string; pixels: number }

type KeptFit = FittedOn & { level: number; fittedAt: number }

const KEPT_AS = "automatic-graphics"

const DAY = 24 * 60 * 60 * 1000

const KEPT_FOR = 30 * DAY

const MOST_GROWTH = 1.25

export function keepFit(level: number, fittedOn: FittedOn) {
  try {
    const fit: KeptFit = { ...fittedOn, level, fittedAt: Date.now() }
    localStorage.setItem(KEPT_AS, JSON.stringify(fit))
  } catch {
    return
  }
}

export function keptLevel({ gpu, pixels }: FittedOn) {
  try {
    const kept = JSON.parse(localStorage.getItem(KEPT_AS) ?? "{}") as Partial<KeptFit>
    const age = Date.now() - (kept.fittedAt ?? 0)
    const recent = age >= 0 && age < KEPT_FOR
    const sameLoad = kept.gpu === gpu && pixels <= (kept.pixels ?? 0) * MOST_GROWTH
    return recent && sameLoad && GRAPHICS_LEVELS[kept.level ?? -1] ? (kept.level ?? null) : null
  } catch {
    return null
  }
}
