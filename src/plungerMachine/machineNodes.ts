import type { BorrowedPart } from "@/props/propModels"

export const HOLE_NODE = "plunger_machine_hole"

export const BLADE_PART = "plunger_machine_blade"

export const SCREEN_PART = "plunger_machine_screen"

const PLANK_VARIANT_OF: Record<number, number> = {
  1: 1,
  2: 2,
  3: 3,
  4: 2,
  5: 3,
}

export const FLOOR_PLANKS = planksNamed("plank")

export const PUSHER_PLANKS = planksNamed("pusher")

function planksNamed(role: string): BorrowedPart[] {
  return Object.entries(PLANK_VARIANT_OF).map(([number, variant]) => ({
    node: `plunger_machine_${role}_${number}_${variant}`,
    part: `plank_${variant}`,
  }))
}
