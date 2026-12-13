import type { Vector3Tuple } from "three"

export const PREVIEW_GROUND_PARTS = [
  "ground_disc_inner",
  "ground_disc_outer",
  "ground_disc_details",
]

export const PREVIEW_TREE_FLOOR_PARTS = ["tree_floor"]

const WIDENING_OVER_TREE_WALL_GAP = 1.13

const SUNK_UNDER_GOLD_RINGS = -0.01

export const TREE_FLOOR_SCALE: Vector3Tuple = [
  WIDENING_OVER_TREE_WALL_GAP,
  1,
  WIDENING_OVER_TREE_WALL_GAP,
]

export const TREE_FLOOR_POSITION: Vector3Tuple = [0, SUNK_UNDER_GOLD_RINGS, 0]
