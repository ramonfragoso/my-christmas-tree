import type { Material, Mesh, Object3D, SkinnedMesh } from "three"
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js"
import { fadeWithPlayer } from "@/nearFade/nearFade"

export const PLAYER_MODEL = "/models/player.glb"

export function dressPlayerModel(scene: Object3D) {
  const model = clone(scene)
  model.traverse((object) => {
    if (!(object as Mesh).isMesh) return
    if ((object as SkinnedMesh).isSkinnedMesh) object.frustumCulled = false
    object.castShadow = true
    object.receiveShadow = true
    const material = (object as Mesh).material as Material & { vertexColors: boolean }
    material.vertexColors = false
    fadeWithPlayer(material)
  })
  return model
}
