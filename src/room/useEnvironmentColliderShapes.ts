import { useMemo } from "react"
import { trianglesOf, verticesIn } from "@/models/meshSurface"
import { partOf } from "@/models/modelPart"
import { useModel } from "@/models/useModel"
import { DISC_COLLIDER_PART, ENVIRONMENT_MODEL, SURFACE_COLLIDER_PARTS } from "./roomModels"

export function useEnvironmentColliderShapes() {
  const { nodes } = useModel(ENVIRONMENT_MODEL)

  return useMemo(() => {
    const geometryOf = (name: string) => partOf(nodes, ENVIRONMENT_MODEL, name).geometry
    const surfaces = SURFACE_COLLIDER_PARTS.map((name) => {
      const geometry = geometryOf(name)
      return { name, vertices: verticesIn(geometry), triangles: trianglesOf(geometry, name) }
    })
    return { disc: verticesIn(geometryOf(DISC_COLLIDER_PART)), surfaces }
  }, [nodes])
}
