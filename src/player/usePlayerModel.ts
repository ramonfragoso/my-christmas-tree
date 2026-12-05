import { useMemo } from "react"
import { useModel } from "@/models/useModel"
import { dressPlayerModel, PLAYER_MODEL } from "./playerModel"
import { usePlayerFacing } from "./usePlayerFacing"
import { usePlayerTuning } from "./usePlayerTuning"

export function usePlayerModel() {
  const { scene } = useModel(PLAYER_MODEL)
  const { facingTime } = usePlayerTuning()
  const model = useMemo(() => dressPlayerModel(scene), [scene])
  const facing = usePlayerFacing(facingTime)

  return { model, facing }
}
