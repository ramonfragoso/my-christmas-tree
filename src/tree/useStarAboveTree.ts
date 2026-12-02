import { useFrame } from "@react-three/fiber"
import { useMemo } from "react"
import { Box3, type Object3D } from "three"
import { placeStarAbove } from "@/stars/starSpot"

const UPDATE_PARENTS = true

const UPDATE_CHILDREN = false

export function useStarAboveTree(topLevel: Object3D) {
  const bounds = useMemo(() => new Box3(), [])

  useFrame(() => {
    topLevel.updateWorldMatrix(UPDATE_PARENTS, UPDATE_CHILDREN)
    placeStarAbove(bounds.setFromObject(topLevel).max.y)
  })
}
