export const STAR_KINDS = ["fivePoint", "sixPoint", "mario", "staryu"] as const

export type StarKind = (typeof STAR_KINDS)[number]

export const STAR_NAMES: Record<StarKind, string> = {
  fivePoint: "5 Point Star",
  sixPoint: "6 Point Star",
  mario: "Mario Star",
  staryu: "Staryu",
}

export const FIRST_STAR: StarKind = STAR_KINDS[0]

export function isStarKind(value: unknown): value is StarKind {
  return STAR_KINDS.includes(value as StarKind)
}
