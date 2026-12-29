import type { SurfaceId } from "./surfaceNames"

type SurfaceSource = {
  part: string
  tileMeters: readonly [number, number]
  mottled?: boolean
}

const PLAIN = [1, 1] as const

export const SURFACE_SOURCES: Record<SurfaceId, SurfaceSource> = {
  wood: { part: "ground_spiral", tileMeters: [4.9, 4.9] },
  "red-boards": { part: "ground_disc_inner", tileMeters: [14.6, 7.3] },
  "green-scales": { part: "ground_disc_outer", tileMeters: [4.8, 4.8] },
  mat: { part: "mat", tileMeters: [10.3, 10.3] },
  padding: { part: "ground_spiral_pad", tileMeters: [4.45, 4.45] },
  ceiling: { part: "ground_spiral_ceiling", tileMeters: [4.5, 4.5] },
  pillar: { part: "pillar", tileMeters: [4.465, 4.465] },
  plaster: { part: "walls", tileMeters: [2.23, 4.46], mottled: true },
  panels: { part: "ceiling", tileMeters: [5, 5] },
  "door-wood": { part: "double_door_frame", tileMeters: [3.4, 3.4] },
  gold: { part: "ceiling_ring", tileMeters: PLAIN },
  "red-plastic": { part: "tree_floor", tileMeters: PLAIN },
}
