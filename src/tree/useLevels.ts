import { useMemo, useRef } from "react"
import { Box3, type Material, type Mesh, type Object3D } from "three"
import { nodeOf, partOf } from "@/models/modelPart"
import { useModel } from "@/models/useModel"
import { useLevelCount } from "./levelCount"
import { stackLevels } from "./levelStack"
import { LEVEL_NODE, TOP_LEVEL_NODE, TREE_MODEL } from "./treeModel"
import { useFoliage } from "./useFoliage"
import { useStarAboveTree } from "./useStarAboveTree"
import { useTreeTopping } from "./useTreeTopping"

export function useLevels(spacing: number) {
  const { nodes } = useModel(TREE_MODEL)
  const level = nodeOf(nodes, TREE_MODEL, LEVEL_NODE)
  const topLevel = nodeOf(nodes, TREE_MODEL, TOP_LEVEL_NODE)
  const [foliage, topFoliage] = useFoliage(
    partOf(nodes, TREE_MODEL, LEVEL_NODE).material,
    partOf(nodes, TREE_MODEL, TOP_LEVEL_NODE).material,
  )
  const topping = useTreeTopping(nodes)
  const count = useLevelCount()
  const levelHeight = useMemo(() => heightOf(level), [level])
  const copies = useRef<Object3D[]>([])
  const topCopy = useMemo(() => foliageCopyOf(topLevel, topFoliage), [topLevel, topFoliage])
  const turns = useRef<number[]>([])

  const { placements } = useMemo(
    () =>
      stackLevels(count, {
        levelHeight,
        spacing,
        turnOf: (index) => (turns.current[index] ??= Math.random()),
      }),
    [count, levelHeight, spacing],
  )

  const top = placements.length - 1
  const levels = placements.map((placement, index) => ({
    ...placement,
    isTop: index === top,
    copy: index === top ? topCopy : (copies.current[index] ??= foliageCopyOf(level, foliage)),
  }))

  useStarAboveTree(topping)

  return { levels, topping }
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
