import { useModelPart } from "@/models/useModelPart"
import { TRUNK_MODEL, TRUNK_PART } from "./roomModels"
import { useTrunkTuning } from "./useTrunkTuning"

export function Trunk() {
  const { geometry, material } = useModelPart(TRUNK_MODEL, TRUNK_PART)
  const { scale } = useTrunkTuning()

  return (
    <mesh
      name={TRUNK_PART}
      geometry={geometry}
      material={material}
      scale={scale}
      castShadow
      receiveShadow
    />
  )
}
