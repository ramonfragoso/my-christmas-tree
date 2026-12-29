import { useFrame } from "@react-three/fiber"
import { useMemo, useRef } from "react"
import type { Group } from "three"
import { useModelPart } from "@/models/useModelPart"
import { fadeNearCamera } from "@/nearFade/nearFade"
import { fogWithRoom } from "@/roomFog/roomFog"
import { STAR_MODEL, STARS, type StarKind } from "./stars"
import { starSpot } from "./starSpot"

const SPIN_PER_FRAME = 0.005

export function useSpinningStar(kind: StarKind) {
  const spinning = useRef<Group>(null!)
  const { part, lift } = STARS[kind]
  const { geometry, material: original } = useModelPart(STAR_MODEL, part)
  const material = useMemo(() => fogWithRoom(fadeNearCamera(original)), [original])

  useFrame(() => {
    spinning.current.rotation.y += SPIN_PER_FRAME
    spinning.current.position.y = starSpot.height + lift
  })

  return {
    spinning,
    geometry,
    material,
    name: part,
  }
}
