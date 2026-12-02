import { useEffect, useMemo } from "react"
import { type Mesh, MeshStandardMaterial, type Object3D } from "three"
import { useModel } from "@/models/useModel"
import { FIREPLACE_MODEL } from "./roomModels"
import { useFireTuning } from "./useFireTuning"

const FIRE_MARKER = "fire"

const FIREPLACE_NAME = "fireplace"

export function useFireplace() {
  const { scene } = useModel(FIREPLACE_MODEL)
  const { emissive, emissiveIntensity } = useFireTuning()
  const { fireplace, flames } = useMemo(() => fireplaceCopyOf(scene), [scene])

  useEffect(() => {
    for (const flame of flames) {
      flame.emissive.set(emissive)
      flame.emissiveIntensity = emissiveIntensity
    }
  }, [flames, emissive, emissiveIntensity])

  return fireplace
}

function fireplaceCopyOf(scene: Object3D) {
  const fireplace = scene.clone()
  const flames: MeshStandardMaterial[] = []
  fireplace.traverse((object) => {
    const mesh = object as Mesh
    if (!mesh.isMesh) return
    mesh.castShadow = true
    mesh.receiveShadow = true
    if (!isFlame(mesh.name)) return
    const glowing = new MeshStandardMaterial()
    glowing.color.copy((mesh.material as MeshStandardMaterial).color)
    mesh.material = glowing
    flames.push(glowing)
  })
  return { fireplace, flames }
}

function isFlame(name: string) {
  return name.toLowerCase().includes(FIRE_MARKER) && name !== FIREPLACE_NAME
}
