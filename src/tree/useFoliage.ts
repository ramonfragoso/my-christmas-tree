import { useLayoutEffect, useMemo } from "react"
import { type Material, MeshPhysicalMaterial, type MeshStandardMaterial } from "three"
import { fadeNearCamera } from "@/nearFade/nearFade"
import { fogWithRoom } from "@/roomFog/roomFog"
import { useFoliageTuning } from "./useFoliageTuning"

type FoliageTuning = ReturnType<typeof useFoliageTuning>

export function useFoliage(baked: Material, bakedTop: Material) {
  const foliage = useFoliageTuning()
  const materials = useMemo(
    () => [
      foliageMaterialOf(baked as MeshStandardMaterial),
      foliageMaterialOf(bakedTop as MeshStandardMaterial),
    ],
    [baked, bakedTop],
  )

  useLayoutEffect(() => {
    const normalScale = (baked as MeshStandardMaterial).normalScale
    for (const material of materials) {
      material.setValues(surfaceOf(foliage))
      material.normalScale.copy(normalScale).multiplyScalar(foliage.normalScale)
    }
  }, [materials, baked, foliage])

  return materials
}

function foliageMaterialOf({ normalMap, aoMap, map }: MeshStandardMaterial) {
  const material = new MeshPhysicalMaterial({
    normalMap,
    aoMap,
    map,
  })
  return fogWithRoom(fadeNearCamera(material))
}

function surfaceOf(foliage: FoliageTuning) {
  return {
    color: foliage.color,
    emissive: foliage.emissive,
    roughness: foliage.roughness,
    metalness: foliage.metalness,
    ior: foliage.ior,
    clearcoat: foliage.clearcoat,
    clearcoatRoughness: foliage.clearcoatRoughness,
    sheen: foliage.sheen,
    sheenColor: foliage.sheenColor,
    sheenRoughness: foliage.sheenRoughness,
    specularIntensity: foliage.specularIntensity,
    specularColor: foliage.specularColor,
    aoMapIntensity: foliage.aoMapIntensity,
    envMapIntensity: foliage.envMapIntensity,
  }
}
