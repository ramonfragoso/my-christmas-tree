import { useFrame } from "@react-three/fiber"
import { useEffect, useMemo } from "react"
import { useAnimeFaceTuning } from "@/animeFace/useAnimeFaceTuning"
import { usePlayerAnimation } from "@/playerAnimation/usePlayerAnimation"
import { useModel } from "@/models/useModel"
import { PlayerSkin } from "@/skin/PlayerSkin"
import { shareSkin } from "@/skin/sharedSkin"
import { useSkinTuning } from "@/skin/useSkinTuning"
import { usePlayerAppearance } from "@/wardrobe/usePlayerAppearance"
import { attachPlayerFace } from "./playerFace"
import { dressPlayerModel, PLAYER_MODEL } from "./playerModel"
import { usePlayerFacing } from "./usePlayerFacing"
import { usePlayerTuning } from "./usePlayerTuning"

export function usePlayerModel() {
  const { scene, animations } = useModel(PLAYER_MODEL)
  const { facingTime } = usePlayerTuning()
  const { model, face, head, skin } = useMemo(() => {
    const dressed = dressPlayerModel(scene)
    const { headCenter, ...attached } = attachPlayerFace(dressed)
    return { model: dressed, ...attached, skin: new PlayerSkin(dressed, headCenter) }
  }, [scene])
  usePlayerAnimation(model, animations)
  const facing = usePlayerFacing(facingTime)
  useAnimeFaceTuning(face, head)
  useSkinTuning(skin)
  usePlayerAppearance(model, skin, face)

  useEffect(() => shareSkin(skin), [skin])

  useEffect(
    () => () => {
      face.dispose()
      skin.dispose()
    },
    [face, skin],
  )

  useFrame((state, delta) => {
    face.update(delta, state.camera)
    skin.update()
  })

  return { model, facing }
}
