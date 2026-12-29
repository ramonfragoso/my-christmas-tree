import { useMemo } from "react"
import type { Material, MeshStandardMaterial } from "three"
import { partOf } from "@/models/modelPart"
import { useModel } from "@/models/useModel"
import { fadeNearCamera } from "@/nearFade/nearFade"
import { fogWithRoom } from "@/roomFog/roomFog"
import { ENVIRONMENT_MODEL, ENVIRONMENT_PARTS, ROOM_WALL_PART, TREE_WALL_PART } from "./roomModels"
import { mottleWall } from "./wallMottle"

const TEXTURE_ANISOTROPY = 8

export function useEnvironmentParts() {
  const { nodes } = useModel(ENVIRONMENT_MODEL)

  return useMemo(
    () =>
      ENVIRONMENT_PARTS.map((name) => {
        const part = partOf(nodes, ENVIRONMENT_MODEL, name)
        sharpenAtGrazingAngles(part.material)
        if (name === TREE_WALL_PART) part.material = fadeNearCamera(part.material.clone())
        if (name === ROOM_WALL_PART) part.material = mottleWall(part.material.clone())
        part.material = fogWithRoom(part.material)
        return { name, ...part }
      }),
    [nodes],
  )
}

function sharpenAtGrazingAngles(material: Material) {
  const { map, normalMap, roughnessMap } = material as MeshStandardMaterial
  for (const texture of [map, normalMap, roughnessMap]) {
    if (texture) texture.anisotropy = TEXTURE_ANISOTROPY
  }
}
