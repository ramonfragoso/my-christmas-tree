import type { Material, Mesh, Object3D } from "three"

export function refreshMaterials(scene: Object3D) {
  scene.traverse((object) => {
    const { material } = object as Mesh
    if (!material) return
    for (const each of Array.isArray(material) ? material : [material]) {
      ;(each as Material).needsUpdate = true
    }
  })
}
