import type { Sharpness } from "@/options/settings"

export type Graphics = {
  softShading: boolean
  shadows: boolean
  glow: boolean
  sharpness: Sharpness
}

export type FrameCost = { processor: number; graphicsCard: number }

type GraphicsLevel = { graphics: Graphics; shareOfFull: FrameCost }

const FULL: Graphics = {
  softShading: true,
  shadows: true,
  glow: true,
  sharpness: "high",
}

const WITHOUT_EFFECTS: Graphics = {
  softShading: false,
  shadows: false,
  glow: false,
  sharpness: "high",
}

export const GRAPHICS_LEVELS: readonly GraphicsLevel[] = [
  { graphics: FULL, shareOfFull: { processor: 1, graphicsCard: 1 } },
  {
    graphics: { ...FULL, softShading: false },
    shareOfFull: { processor: 0.75, graphicsCard: 0.47 },
  },
  {
    graphics: { ...FULL, softShading: false, shadows: false },
    shareOfFull: { processor: 0.36, graphicsCard: 0.4 },
  },
  { graphics: WITHOUT_EFFECTS, shareOfFull: { processor: 0.33, graphicsCard: 0.38 } },
  {
    graphics: { ...WITHOUT_EFFECTS, sharpness: "medium" },
    shareOfFull: { processor: 0.33, graphicsCard: 0.31 },
  },
  {
    graphics: { ...WITHOUT_EFFECTS, sharpness: "low" },
    shareOfFull: { processor: 0.33, graphicsCard: 0.21 },
  },
]

export const PHONE_GRAPHICS = WITHOUT_EFFECTS

export const FULL_LEVEL = 0

const LIGHTEST_LEVEL = GRAPHICS_LEVELS.length - 1

const AFFORDABLE_MILLISECONDS = 30

export function levelAffordedAt(fullCost: FrameCost) {
  const afforded = GRAPHICS_LEVELS.findIndex(
    ({ shareOfFull }) =>
      fullCost.processor * shareOfFull.processor <= AFFORDABLE_MILLISECONDS &&
      fullCost.graphicsCard * shareOfFull.graphicsCard <= AFFORDABLE_MILLISECONDS,
  )
  return afforded === -1 ? LIGHTEST_LEVEL : afforded
}
