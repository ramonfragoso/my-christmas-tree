import { useMemo } from "react"
import { flattenPoints, outerHullPoints } from "@/models/hullPoints"
import { trianglesOf, verticesIn } from "@/models/meshSurface"
import { partOf } from "@/models/modelPart"
import { useModel } from "@/models/useModel"
import type { LevelPlacement } from "./levelStack"
import { layoutKey, levelMatrix, treeMatrix, type TreeLayout } from "./treeLayout"
import { COLLIDER_NODE, HOLDER_NODE, TREE_MODEL } from "./treeModel"

const HOLDER_BINS = { around: 12, up: 4 }

export function useTreeColliderShapes(placements: readonly LevelPlacement[], layout: TreeLayout) {
  const { nodes } = useModel(TREE_MODEL)
  const outlines = useMemo(() => {
    const surface = partOf(nodes, TREE_MODEL, COLLIDER_NODE).geometry
    return {
      holder: outerHullPoints(partOf(nodes, TREE_MODEL, HOLDER_NODE).geometry, HOLDER_BINS),
      surface: { geometry: surface, triangles: trianglesOf(surface, COLLIDER_NODE) },
    }
  }, [nodes])
  const key = layoutKey(layout)

  return useMemo(() => {
    const tree = treeMatrix(layout)
    const top = levelMatrix(tree, placements[placements.length - 1])
    return {
      key,
      surface: {
        vertices: verticesIn(outlines.surface.geometry, tree),
        triangles: outlines.surface.triangles,
      },
      holder: flattenPoints(outlines.holder, (point) => point.applyMatrix4(top)),
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [outlines, placements, key])
}
