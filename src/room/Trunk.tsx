import { useMemo } from "react"
import { useModelPart } from "@/models/useModelPart"
import { fadeNearCamera } from "@/nearFade/nearFade"
import { fogWithRoom } from "@/roomFog/roomFog"
import { TRUNK_MODEL, TRUNK_PART } from "./roomModels"
import { useTrunkTuning } from "./useTrunkTuning"

export function Trunk() {
  const part = useModelPart(TRUNK_MODEL, TRUNK_PART)
  const material = useMemo(() => fogWithRoom(fadeNearCamera(part.material)), [part])
  const { scale } = useTrunkTuning()

  return (
    <mesh
      name={TRUNK_PART}
      geometry={part.geometry}
      material={material}
      scale={scale}
      castShadow
      receiveShadow
    />
  )
}
