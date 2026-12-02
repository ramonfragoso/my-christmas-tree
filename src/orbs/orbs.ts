export const ORB_MODEL = "/models/orbs.glb"

export const ORB_KINDS = [
  "red",
  "glitter",
  "trees",
  "bells",
  "stars",
  "gold",
  "silver",
  "wool",
] as const

export type OrbKind = (typeof ORB_KINDS)[number]

type OrbModel = { part: string; label: string; emoji: string }

export const ORBS: Record<OrbKind, OrbModel> = {
  red: { part: "orb_red_Baked001", label: "Red Orb", emoji: "🔴" },
  glitter: { part: "orb_glitter_Baked001", label: "Glitter Orb", emoji: "✨" },
  trees: { part: "orb_trees_Baked001", label: "Trees Orb", emoji: "🌲" },
  bells: { part: "orb_bells_Baked001", label: "Bells Orb", emoji: "🔔" },
  stars: { part: "orb_stars_Baked001", label: "Stars Orb", emoji: "⭐" },
  gold: { part: "orb_gold_Baked001", label: "Gold Orb", emoji: "🟡" },
  silver: { part: "orb_silver_Baked001", label: "Silver Orb", emoji: "⚪" },
  wool: { part: "orb_wool_Baked001", label: "Wool Orb", emoji: "🧶" },
}

export const CHAIN_PARTS = [
  "chain_pin001",
  "chain001_Baked002",
  "chain002_Baked002",
  "chain003_Baked002",
  "chain004_Baked002",
]

export const ORB_MODEL_RADIUS = 0.8

export function orbScale(size: number) {
  return size / ORB_MODEL_RADIUS
}
