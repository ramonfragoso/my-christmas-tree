import { levaStore } from "leva"
import { useEffect } from "react"
import { STAR_KINDS } from "@/stars/starKinds"
import { CHOOSE_ANYWHERE, useStarTuning } from "@/stars/useStarTuning"
import { closeStarPanel, openStarPanel, starPanel, useStarPanel } from "./starPanel"
import { StarTiles } from "./StarStations"
import { useStarShot } from "./useStarShot"

const NOT_FROM_PANEL = false

export function StarChoosing() {
  const { chooseAnywhere } = useStarTuning()
  const panel = useStarPanel()
  useStarShot()

  useEffect(() => {
    if (chooseAnywhere) {
      if (!openStarPanel(STAR_KINDS, true)) switchOff()
    } else if (starPanel()?.anywhere) closeStarPanel()
  }, [chooseAnywhere])

  useEffect(() => {
    if (panel?.anywhere) return switchOff
  }, [panel])

  return panel ? <StarTiles /> : null
}

function switchOff() {
  levaStore.setValueAtPath(CHOOSE_ANYWHERE, false, NOT_FROM_PANEL)
}
