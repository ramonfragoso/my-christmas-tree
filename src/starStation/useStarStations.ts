import { type RefObject, useEffect, useMemo, useRef } from "react"
import { type Object3D, type Vector3 } from "three"
import type { Prop } from "@/courses/course"
import { allFound, starTally } from "@/courseStars/starTally"
import { isTimeTrial } from "@/gameMode/gameMode"
import { gapToBox } from "@/interact/gapToBox"
import { type Interactable, OUT_OF_REACH } from "@/interact/interactables"
import { interactTo, type Prompts } from "@/interact/interactPrompt"
import { useInteractable } from "@/interact/useInteractable"
import { playerSpot } from "@/player/playerSpot"
import { starStationLook } from "./stationModel"
import { closeStarPanel, openStarPanel } from "./starPanel"
import { stationPower } from "./stationPower"
import { playInterfaceSound } from "@/ui/interfaceSounds"
import { useStarStationTuning } from "./useStarStationTuning"

export type StarStations = {
  props: readonly Prop[]
  shown: RefObject<(Object3D | null)[]>
  active: boolean
}

const CHOOSE_A_STAR = interactTo("Choose a Star")

const lockedPrompts = new Map<string, Prompts>()

export function useStarStations({ props, shown, active }: StarStations) {
  const { reach } = useStarStationTuning()
  const nearest = useRef(OUT_OF_REACH)

  const interactable = useMemo<Interactable>(() => {
    const gapFrom = (center: Vector3) => {
      nearest.current = OUT_OF_REACH
      if (!active || isTimeTrial() || !playerSpot.grounded || !starTally()) return OUT_OF_REACH
      const { boxes } = starStationLook()
      props.forEach(({ kind, scale }, index) => {
        const object = shown.current[index]
        if (kind !== "star-station" || !object) return
        for (const box of boxes) {
          const gap = gapToBox(object, box, scale, center)
          if (gap <= reach) nearest.current = Math.min(nearest.current, gap)
        }
      })
      return nearest.current
    }
    return {
      carrying: () => false,
      gapFrom,
      prompt: () => (worksNow() ? CHOOSE_A_STAR : lockedPrompt()),
      interact() {
        const tally = starTally()
        if (tally && worksNow()) openStarPanel(tally.kinds)
        else playInterfaceSound("uiRefuse")
      },
    }
  }, [props, shown, reach, active])
  useInteractable(interactable)

  useEffect(() => closeStarPanel, [])
}

function worksNow() {
  return stationPower.on && allFound(starTally())
}

function lockedPrompt(): Prompts | null {
  const tally = starTally()
  if (!tally) return null
  const count = `${tally.found}/${tally.total}`
  const known = lockedPrompts.get(count)
  if (known) return known
  const prompts: Prompts = [{ does: "Collect every Star to use it", detail: count }]
  lockedPrompts.set(count, prompts)
  return prompts
}
