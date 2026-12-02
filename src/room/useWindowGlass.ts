import { useEffect, useMemo } from "react"
import { MeshPhysicalMaterial, type MeshStandardMaterial } from "three"
import { useModelPart } from "@/models/useModelPart"
import { WINDOW_GLASS_MODEL, WINDOW_GLASS_PART } from "./roomModels"
import { useWindowGlassTuning } from "./useWindowGlassTuning"

export function useWindowGlass() {
  const { geometry, material: exported } = useModelPart(WINDOW_GLASS_MODEL, WINDOW_GLASS_PART)
  const glass = useWindowGlassTuning()
  const material = useMemo(() => glassMaterialFrom(exported as MeshStandardMaterial), [exported])

  useEffect(() => {
    material.setValues(glass)
    material.needsUpdate = true
  }, [material, glass])

  return { geometry, material }
}

function glassMaterialFrom(exported: MeshStandardMaterial) {
  return new MeshPhysicalMaterial({
    map: exported.map,
    normalMap: exported.normalMap,
    roughnessMap: exported.roughnessMap,
    metalnessMap: exported.metalnessMap,
  })
}
