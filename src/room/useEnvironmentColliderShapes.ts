import { useMemo } from "react"
import type { BufferGeometry } from "three"
import { trianglesOf, verticesIn } from "@/models/meshSurface"
import { partOf } from "@/models/modelPart"
import { useModel } from "@/models/useModel"
import {
  DISC_COLLIDER_PART,
  ENVIRONMENT_MODEL,
  SPIRAL_COLLIDER_PART,
  TREE_WALL_PART,
} from "./roomModels"

export function useEnvironmentColliderShapes() {
  const { nodes } = useModel(ENVIRONMENT_MODEL)

  return useMemo(() => {
    const disc = partOf(nodes, ENVIRONMENT_MODEL, DISC_COLLIDER_PART).geometry
    const spiral = partOf(nodes, ENVIRONMENT_MODEL, SPIRAL_COLLIDER_PART).geometry
    const treeWall = partOf(nodes, ENVIRONMENT_MODEL, TREE_WALL_PART).geometry
    return {
      disc: verticesIn(disc),
      spiral: surfaceOf(spiral, SPIRAL_COLLIDER_PART),
      treeWall: surfaceOf(treeWall, TREE_WALL_PART),
    }
  }, [nodes])
}

function surfaceOf(geometry: BufferGeometry, name: string) {
  return { vertices: verticesIn(geometry), triangles: trianglesOf(geometry, name) }
}
