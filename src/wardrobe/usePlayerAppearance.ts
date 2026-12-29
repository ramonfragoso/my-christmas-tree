import { useFrame } from "@react-three/fiber"
import { useEffect, useLayoutEffect, useMemo, useRef } from "react"
import type { Object3D } from "three"
import type { AnimeFace } from "@/animeFace/AnimeFace"
import { createHairLook } from "@/hair/hairLook"
import { useHairTuning } from "@/hair/useHairTuning"
import { loadingDone } from "@/loading/loading"
import type { PlayerSkin } from "@/skin/PlayerSkin"
import { recallAppearance, useAppearance } from "./appearance"
import { PlayerClothes } from "./PlayerClothes"

export function usePlayerAppearance(model: Object3D, skin: PlayerSkin, face: AnimeFace) {
  const worn = useAppearance()
  const hairTuning = useHairTuning()
  const clothes = useMemo(() => new PlayerClothes(model), [model])
  const hair = useMemo(createHairLook, [])
  const dressed = useRef(false)

  useLayoutEffect(() => hair.dress(model), [hair, model])

  useEffect(recallAppearance, [])

  useEffect(() => () => hair.dispose(), [hair])

  useEffect(() => hair.apply(hairTuning), [hair, hairTuning])

  useEffect(() => hair.setColor(worn.hairColor), [hair, worn.hairColor])

  useEffect(() => {
    if (worn.skinColor) skin.setSkinColor(worn.skinColor)
  }, [skin, worn.skinColor])

  useEffect(() => {
    if (face.expression !== worn.expression) face.setExpression(worn.expression)
  }, [face, worn])

  useEffect(() => {
    dressed.current = loadingDone()
    if (dressed.current) clothes.wear(worn)
    else clothes.showAll()
  }, [clothes, worn])

  useFrame(() => {
    hair.update()
    if (dressed.current || !loadingDone()) return
    dressed.current = true
    clothes.wear(worn)
  })
}
