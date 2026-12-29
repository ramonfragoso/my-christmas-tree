import type { MetSide } from "./proximitySnap"

export const FLASH_SECONDS = 0.6

export const sideFlash = { side: null as MetSide | null, key: "", startedAt: -Infinity }

export function flashSide(side: MetSide | null, key: string) {
  if (!side) {
    sideFlash.key = ""
    return
  }
  sideFlash.side = side
  if (key === sideFlash.key) return
  sideFlash.key = key
  sideFlash.startedAt = performance.now() / 1000
}
