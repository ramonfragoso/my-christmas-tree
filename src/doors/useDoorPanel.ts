import { useMemo } from "react"
import { verticesIn } from "@/models/meshSurface"
import { nodeOf, partOf } from "@/models/modelPart"
import { useModel } from "@/models/useModel"
import { ENVIRONMENT_MODEL } from "@/room/roomModels"
import { fogWithRoom } from "@/roomFog/roomFog"

export function useDoorPanel(name: string) {
  const { nodes } = useModel(ENVIRONMENT_MODEL)

  return useMemo(() => {
    const { position, quaternion } = nodeOf(nodes, ENVIRONMENT_MODEL, name)
    const { geometry, material } = partOf(nodes, ENVIRONMENT_MODEL, name)
    geometry.computeBoundingBox()
    const { min, max } = geometry.boundingBox!
    return {
      position,
      quaternion,
      geometry,
      material: fogWithRoom(material),
      outline: verticesIn(geometry),
      turnIntoRoom: Math.sign(min.x + max.x),
    }
  }, [nodes, name])
}
