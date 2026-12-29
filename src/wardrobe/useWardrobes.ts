import { type RefObject, useEffect, useMemo, useRef } from "react"
import { type Object3D, Vector3 } from "three"
import type { Prop } from "@/courses/course"
import type { InputDevice } from "@/input/inputDevice"
import { type Interactable, OUT_OF_REACH } from "@/interact/interactables"
import { pressTo } from "@/interact/interactPrompt"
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

const NO_WARDROBE = -1

const local = new Vector3()

const nearestPoint = new Vector3()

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
      prompt: (device: InputDevice) => pressTo(device, "change clothes"),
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

function gapToBox(object: Object3D, { center, half }: PropBox, scale: number, from: Vector3) {
  object.worldToLocal(local.copy(from)).divideScalar(scale)
  nearestPoint.set(
    clampAround(local.x, center[0], half[0]),
    clampAround(local.y, center[1], half[1]),
    clampAround(local.z, center[2], half[2]),
  )
  return local.distanceTo(nearestPoint) * scale
}

function clampAround(value: number, center: number, half: number) {
  return Math.min(Math.max(value, center - half), center + half)
}
