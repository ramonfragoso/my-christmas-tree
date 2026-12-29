import { useMemo } from "react"
import { Group, type Material, type Mesh, type Object3D } from "three"
import { nodeOf } from "@/models/modelPart"
import { fadeNearCamera } from "@/nearFade/nearFade"
import { fogWithRoom } from "@/roomFog/roomFog"
import { HOLDER_NODE, SNOW_NODE, TREE_MODEL } from "./treeModel"

const TOPPING_NODES = [SNOW_NODE, HOLDER_NODE]

export function useTreeTopping(nodes: Record<string, Object3D>) {
  return useMemo(() => {
    const topping = new Group()
    for (const name of TOPPING_NODES) {
      const part = nodeOf(nodes, TREE_MODEL, name).clone()
      part.traverse((object) => {
        const mesh = object as Mesh
        if (!mesh.isMesh) return
        mesh.castShadow = true
        mesh.receiveShadow = true
        fogWithRoom(fadeNearCamera(mesh.material as Material))
      })
      topping.add(part)
    }
    return topping
  }, [nodes])
}
