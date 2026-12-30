import { useFrame } from "@react-three/fiber"
import { useMemo } from "react"
import { type Mesh, type Object3D, Vector3 } from "three"
import { placeStarHolder } from "@/stars/starSpot"
import { spikeTipOf } from "./spikeTip"
import { HOLDER_NODE } from "./treeModel"

const UPDATE_PARENTS = true

const UPDATE_CHILDREN = true

export function useStarAboveTree(treeTop: Object3D) {
  const holder = useMemo(() => treeTop.getObjectByName(HOLDER_NODE) as Mesh, [treeTop])
  const spike = useMemo(() => spikeTipOf(holder.geometry), [holder])
  const tip = useMemo(() => new Vector3(), [])
  const scale = useMemo(() => new Vector3(), [])

  useFrame(() => {
    holder.updateWorldMatrix(UPDATE_PARENTS, UPDATE_CHILDREN)
    tip.copy(spike.center).applyMatrix4(holder.matrixWorld)
    scale.setFromMatrixScale(holder.matrixWorld)
    placeStarHolder(tip, spike.radius * scale.x)
  })
}
