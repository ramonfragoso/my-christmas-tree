export const BALL_KINDS = ["red", "green", "tiles", "gold", "snowflake"] as const

export type BallKind = (typeof BALL_KINDS)[number]

export const BALL_KIND_NAMES: Record<BallKind, string> = {
  red: "Red",
  green: "Green",
  tiles: "Tiles",
  gold: "Gold",
  snowflake: "Snowflake",
}

export function isBallKind(value: unknown): value is BallKind {
  return BALL_KINDS.includes(value as BallKind)
}

export function ballKindAfter(kind: BallKind | undefined): BallKind {
  if (kind === undefined) return BALL_KINDS[0]
  return BALL_KINDS[(BALL_KINDS.indexOf(kind) + 1) % BALL_KINDS.length]
}
