import { useMemo } from "react"
import type { BufferGeometry, Vector3Tuple } from "three"
import { useModelPart } from "@/models/useModelPart"
import { LEVEL_NODE, TREE_MODEL } from "./treeModel"
import { useTreeTuning } from "./useTreeTuning"

export type TreeReach = { center: Vector3Tuple; radius: number }

export function useTreeReach(): TreeReach {
  const { geometry } = useModelPart(TREE_MODEL, LEVEL_NODE)
  const { position, scale, levelSize } = useTreeTuning()
  const widest = useMemo(() => widestRadiusOf(geometry), [geometry])
  return useMemo(
    () => ({ center: position as Vector3Tuple, radius: widest * levelSize * scale }),
    [position, widest, levelSize, scale],
  )
}

function widestRadiusOf(geometry: BufferGeometry) {
  const position = geometry.getAttribute("position")
  let widest = 0
  for (let index = 0; index < position.count; index++) {
    widest = Math.max(widest, Math.hypot(position.getX(index), position.getZ(index)))
  }
  return widest
}
