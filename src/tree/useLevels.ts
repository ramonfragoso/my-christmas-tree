import { useMemo, useRef } from "react"
import { Box3, type Material, type Mesh, type Object3D } from "three"
import { nodeOf } from "@/models/modelPart"
import { useModel } from "@/models/useModel"
import { useLevelCount } from "./levelCount"
import { stackLevels } from "./levelStack"
import { LEVEL_NODE, TREE_MODEL } from "./treeModel"
import { useFoliage } from "./useFoliage"
import { useStarAboveTree } from "./useStarAboveTree"

export function useLevels() {
  const { nodes: treeNodes } = useModel(TREE_MODEL)
  const foliage = useFoliage()
  const count = useLevelCount()
  const level = nodeOf(treeNodes, TREE_MODEL, LEVEL_NODE)
  const levelHeight = useMemo(() => heightOf(level), [level])
  const copies = useRef<Object3D[]>([])
  const turns = useRef<number[]>([])

  const { placements } = useMemo(
    () => stackLevels(count, levelHeight, (index) => (turns.current[index] ??= Math.random())),
    [count, levelHeight],
  )

  const levels = placements.map((placement, index) => ({
    ...placement,
    copy: (copies.current[index] ??= foliageCopyOf(level, foliage)),
  }))

  useStarAboveTree(levels[levels.length - 1].copy)

  return levels
}

function foliageCopyOf(level: Object3D, foliage: Material) {
  const copy = level.clone()
  copy.traverse((object) => {
    const mesh = object as Mesh
    if (!mesh.isMesh) return
    mesh.material = foliage
    mesh.castShadow = true
    mesh.receiveShadow = true
  })
  return copy
}

function heightOf(object: Object3D) {
  const box = new Box3().setFromObject(object)
  return box.max.y - box.min.y
}
