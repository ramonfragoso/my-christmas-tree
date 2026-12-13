import { useMemo } from "react"
import type { Material, MeshStandardMaterial } from "three"
import { partOf } from "@/models/modelPart"
import { useModel } from "@/models/useModel"
import { fadeNearCamera } from "@/nearFade/nearFade"
import { ENVIRONMENT_MODEL, TREE_WALL_PART } from "./roomModels"

const TEXTURE_ANISOTROPY = 8

export function useEnvironmentParts(names: readonly string[]) {
  const { nodes } = useModel(ENVIRONMENT_MODEL)

  return useMemo(
    () =>
      names.map((name) => {
        const part = partOf(nodes, ENVIRONMENT_MODEL, name)
        sharpenAtGrazingAngles(part.material)
        if (name === TREE_WALL_PART) part.material = fadeNearCamera(part.material.clone())
        return { name, ...part }
      }),
    [nodes, names],
  )
}

function sharpenAtGrazingAngles(material: Material) {
  const { map, normalMap, roughnessMap } = material as MeshStandardMaterial
  for (const texture of [map, normalMap, roughnessMap]) {
    if (texture) texture.anisotropy = TEXTURE_ANISOTROPY
  }
}
