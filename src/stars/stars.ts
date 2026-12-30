import { Color, type Material, type MeshStandardMaterial, type Object3D } from "three"
import { type ModelPart, partOf } from "@/models/modelPart"
import { STAR_KINDS, type StarKind } from "./starKinds"

export const STAR_MODEL = "/models/stars.glb"

const STAR_PARTS: Record<StarKind, string> = {
  fivePoint: "5_point_star_Baked001",
  sixPoint: "6_point_star_Baked001",
  mario: "mariostar_Baked001",
  staryu: "staryu_Baked001",
}

const METAL_WITH_NOTHING_TO_REFLECT = 0.6

const WASHOUT_SHADE = "#8c8c8c"

export type StarParts = Record<StarKind, ModelPart>

const known = new WeakMap<object, StarParts>()

export function starPartsOf(nodes: Record<string, Object3D>): StarParts {
  const before = known.get(nodes)
  if (before) return before
  const parts = Object.fromEntries(
    STAR_KINDS.map((kind) => {
      const { geometry, material } = partOf(nodes, STAR_MODEL, STAR_PARTS[kind])
      const part: ModelPart = { geometry, material: paintedMetal(material) }
      return [kind, part]
    }),
  ) as StarParts
  known.set(nodes, parts)
  return parts
}

function paintedMetal(material: Material) {
  const painted = material.clone() as MeshStandardMaterial
  painted.metalness *= METAL_WITH_NOTHING_TO_REFLECT
  painted.color.multiply(new Color(WASHOUT_SHADE))
  return painted
}
