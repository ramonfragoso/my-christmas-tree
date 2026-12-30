import { useFrame } from "@react-three/fiber"
import { useMemo } from "react"
import { Box3, type Object3D } from "three"
import { placeStarHolder } from "@/stars/starSpot"

const UPDATE_PARENTS = true

const UPDATE_CHILDREN = false

export function useStarAboveTree(treeTop: Object3D) {
  const bounds = useMemo(() => new Box3(), [])

  useFrame(() => {
    treeTop.updateWorldMatrix(UPDATE_PARENTS, UPDATE_CHILDREN)
    placeStarHolder(bounds.setFromObject(treeTop).max.y)
  })
}
