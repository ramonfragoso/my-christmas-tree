import { type RefObject, useEffect, useMemo, useRef } from "react"
import { type Object3D, Vector3 } from "three"
import type { Prop } from "@/courses/course"
import { gapToBox } from "@/interact/gapToBox"
import { type Interactable, OUT_OF_REACH } from "@/interact/interactables"
import { interactTo } from "@/interact/interactPrompt"
import { useInteractable } from "@/interact/useInteractable"
import { playerSpot } from "@/player/playerSpot"
import type { PropBox } from "@/props/usePropLooks"
import { useWardrobeTuning } from "./useWardrobeTuning"
import { closeWardrobe, openWardrobe } from "./wardrobePanel"
import { startWardrobeShot } from "./wardrobeShot"

type Wardrobes = {
  props: readonly Prop[]
  shown: RefObject<(Object3D | null)[]>
  box: PropBox
  active: boolean
}

const CHANGE_CLOTHES = interactTo("Change clothes")

const NO_WARDROBE = -1

const wardrobeAt = new Vector3()

export function useWardrobes({ props, shown, box, active }: Wardrobes) {
  const { reach } = useWardrobeTuning()
  const nearest = useRef(NO_WARDROBE)

  const interactable = useMemo<Interactable>(
    () => ({
      carrying: () => false,
      gapFrom(center) {
        nearest.current = NO_WARDROBE
        if (!active || !playerSpot.grounded) return OUT_OF_REACH
        let closest = OUT_OF_REACH
        props.forEach((prop, index) => {
          const object = shown.current[index]
          if (prop.kind !== "wardrobe" || !object) return
          const gap = gapToBox(object, box, prop.scale, center)
          if (gap > reach || gap >= closest) return
          closest = gap
          nearest.current = index
        })
        return closest
      },
      prompt: () => CHANGE_CLOTHES,
      interact() {
        const object = shown.current[nearest.current]
        if (!object) return
        startWardrobeShot(object.getWorldPosition(wardrobeAt))
        openWardrobe()
      },
    }),
    [props, shown, box, reach, active],
  )
  useInteractable(interactable)

  useEffect(() => closeWardrobe, [])
}
