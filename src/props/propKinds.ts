export const PROP_KINDS = [
  "wood-crate",
  "metal-crate",
  "plank",
  "platform",
  "corner-platform",
  "candy-cane",
  "gift-box",
  "target",
  "plunger",
  "plunger-machine",
  "wardrobe",
  "checkpoint",
  "star",
  "star-station",
] as const

export type PropKind = (typeof PROP_KINDS)[number]

export const PROP_NAMES: Record<PropKind, string> = {
  "wood-crate": "Wood Crate",
  "metal-crate": "Metal Crate",
  plank: "Plank",
  platform: "Platform",
  "corner-platform": "Corner Platform",
  "candy-cane": "Candy Cane",
  "gift-box": "Gift Box",
  target: "Target",
  plunger: "Plunger",
  "plunger-machine": "Plunger Machine",
  wardrobe: "Wardrobe",
  checkpoint: "Checkpoint",
  star: "Star",
  "star-station": "Star Station",
}

export const WRAPS = ["blue", "red", "green"] as const

export type Wrap = (typeof WRAPS)[number]

export const WRAP_NAMES: Record<Wrap, string> = { blue: "Blue", red: "Red", green: "Green" }

export const PLANK_VARIANTS = [1, 2, 3] as const

export type PlankVariant = (typeof PLANK_VARIANTS)[number]

export const CARRIED_KINDS: readonly PropKind[] = ["wood-crate", "metal-crate", "gift-box"]

export const ONE_SIZE_KINDS: readonly PropKind[] = ["plunger", "plunger-machine"]

export const ALWAYS_STATIC_KINDS: readonly PropKind[] = [
  "plunger-machine",
  "wardrobe",
  "checkpoint",
  "star",
  "star-station",
]

export function isPropKind(value: unknown): value is PropKind {
  return PROP_KINDS.includes(value as PropKind)
}

export function isWrap(value: unknown): value is Wrap {
  return WRAPS.includes(value as Wrap)
}

export function isPlankVariant(value: unknown): value is PlankVariant {
  return PLANK_VARIANTS.includes(value as PlankVariant)
}

export function isResizable(kind: PropKind) {
  return !ONE_SIZE_KINDS.includes(kind)
}

export function canBeLoose(kind: PropKind) {
  return !ALWAYS_STATIC_KINDS.includes(kind)
}

export function isCarriedKind(kind: PropKind) {
  return CARRIED_KINDS.includes(kind)
}
