export const TRUNK_MODEL = "/models/trunk.glb"

export const TRUNK_PART = "trunk"

export const ENVIRONMENT_MODEL = "/models/environment.glb"

export const TREE_WALL_PART = "tree_wall"

export const ROOM_WALL_PART = "walls"

const DOOR_PARTS = ["spiral_doors", "double_door_frame"]

const SPIRAL_PARTS = [
  "ground_spiral",
  "ground_spiral_pad",
  "ground_spiral_ceiling",
  "mat",
  "spiral_edge",
  "spiral_edge_top",
]

export const UNSHADOWING_PARTS = [
  ...SPIRAL_PARTS,
  ...DOOR_PARTS,
  ROOM_WALL_PART,
  "pillar",
  "pillar_cornice",
  "pillar_crown",
  "wall_cornice",
  "wall_crown",
  "ceiling",
  "ceiling_ring",
]

export const ENVIRONMENT_PARTS = [
  "ground_disc_inner",
  "ground_disc_outer",
  "ground_disc_details",
  "ground_spiral",
  "ground_spiral_pad",
  "ground_spiral_ceiling",
  "mat",
  TREE_WALL_PART,
  "tree_floor",
  "spiral_edge",
  "spiral_edge_top",
  ROOM_WALL_PART,
  "pillar",
  "pillar_cornice",
  "pillar_crown",
  "wall_cornice",
  "wall_crown",
  "ceiling",
  "ceiling_ring",
  ...DOOR_PARTS,
]

export const DISC_COLLIDER_PART = "ground_disc_collider"

export const SURFACE_COLLIDER_PARTS = [
  "ground_spiral_collider",
  "pillar_collider",
  "wall_collider",
  "tree_wall_collider",
  ...DOOR_PARTS,
]
