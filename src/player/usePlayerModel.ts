import { useFrame } from "@react-three/fiber"
import { useEffect, useMemo } from "react"
import { useAnimeFaceTuning } from "@/animeFace/useAnimeFaceTuning"
import { useModel } from "@/models/useModel"
import { attachPlayerFace } from "./playerFace"
import { dressPlayerModel, PLAYER_MODEL } from "./playerModel"
import { usePlayerFacing } from "./usePlayerFacing"
import { usePlayerTuning } from "./usePlayerTuning"

export function usePlayerModel() {
  const { scene } = useModel(PLAYER_MODEL)
  const { facingTime } = usePlayerTuning()
  const { model, face, head } = useMemo(() => {
    const dressed = dressPlayerModel(scene)
    return { model: dressed, ...attachPlayerFace(dressed) }
  }, [scene])
  const facing = usePlayerFacing(facingTime)
  useAnimeFaceTuning(face, head)

  useEffect(() => () => face.dispose(), [face])

  useFrame((state, delta) => face.update(delta, state.camera))

  return { model, facing }
}
