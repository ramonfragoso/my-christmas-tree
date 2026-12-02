import { useLayoutEffect, useMemo, useRef } from "react"
import type { InstancedMesh } from "three"
import { useModelPart } from "@/models/useModelPart"
import { floorTileMatrices } from "./floorGrid"
import { FLOOR_PART, ROOM_MODEL } from "./roomModels"

export function useFloor() {
  const { geometry, material } = useModelPart(ROOM_MODEL, FLOOR_PART)
  const tiles = useRef<InstancedMesh>(null!)
  const matrices = useMemo(() => floorTileMatrices(geometry), [geometry])

  useLayoutEffect(() => {
    const floor = tiles.current
    matrices.forEach((matrix, index) => floor.setMatrixAt(index, matrix))
    floor.instanceMatrix.needsUpdate = true
    floor.computeBoundingSphere()
  }, [matrices])

  return {
    tiles,
    geometry,
    material,
    count: matrices.length,
  }
}
