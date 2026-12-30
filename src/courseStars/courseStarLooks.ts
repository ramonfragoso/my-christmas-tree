import {
  type BufferGeometry,
  DynamicDrawUsage,
  InstancedBufferAttribute,
  type Material,
} from "three"
import { attribute, varying } from "three/tsl"
import { fadeNearCameraAndBy } from "@/nearFade/nearFade"
import { STAR_KINDS, type StarKind } from "@/stars/starKinds"
import type { StarParts } from "@/stars/stars"

export type CourseStarLook = {
  geometry: BufferGeometry
  material: Material
  shares: InstancedBufferAttribute
}

export type CourseStarLooks = Record<StarKind, CourseStarLook>

export const MOST_STARS_PER_KIND = 64

const SHARE_ATTRIBUTE = "starShare"

const WHOLE = 1

const made = new WeakMap<StarParts, CourseStarLooks>()

export function courseStarLooks(parts: StarParts): CourseStarLooks {
  const before = made.get(parts)
  if (before) return before
  const looks = Object.fromEntries(
    STAR_KINDS.map((kind) => {
      const shares = new InstancedBufferAttribute(
        new Float32Array(MOST_STARS_PER_KIND).fill(WHOLE),
        1,
      )
      shares.setUsage(DynamicDrawUsage)
      const geometry = parts[kind].geometry.clone()
      geometry.setAttribute(SHARE_ATTRIBUTE, shares)
      const share = varying(attribute<"float">(SHARE_ATTRIBUTE, "float"))
      const material = fadeNearCameraAndBy(parts[kind].material.clone(), share, "starFade")
      return [kind, { geometry, material, shares }]
    }),
  ) as CourseStarLooks
  made.set(parts, looks)
  return looks
}
