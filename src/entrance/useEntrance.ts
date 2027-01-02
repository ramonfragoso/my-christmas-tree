import { useFrame } from "@react-three/fiber"
import { useEffect, useMemo, useRef } from "react"
import { stagedShot } from "@/camera/stagedShot"
import { doorSwing } from "@/doors/doorSwing"
import { useDoorTuning } from "@/doors/useDoorTuning"
import { useDoorway } from "@/doors/useDoorway"
import { isTimeTrial } from "@/gameMode/gameMode"
import { type Interactable, OUT_OF_REACH } from "@/interact/interactables"
import { interactTo } from "@/interact/interactPrompt"
import { useInteractable } from "@/interact/useInteractable"
import { playerSpot } from "@/player/playerSpot"
import { setRoomFogRange, setRoomFogStrength } from "@/roomFog/roomFog"
import { useRoomFogTuning } from "@/roomFog/useRoomFogTuning"
import { INTERACT_PRIORITY } from "@/world/physicsSettings"
import { cancelEntryShot, startEntryShot } from "./entryShot"
import { cameInside } from "./entranceMoments"
import { useEntranceTuning } from "./useEntranceTuning"

const OPEN_DOOR = interactTo("Open")

const DOORWAY_HALF_WIDTH = 3.5

type DoorPhase = "shut" | "opening" | "open" | "slamming"

export function useEntrance() {
  const { center, radius } = useDoorway()
  const { reach, openTime, slamDepth, slamTime } = useEntranceTuning()
  const { fogStart, fogEnd, clearTime } = useRoomFogTuning()
  const { opening: tunedOpening } = useDoorTuning()
  const phase = useRef<DoorPhase>("shut")
  const wasOutside = useRef(false)
  const cameIn = useRef(false)
  const fog = useRef(0)

  const door = useMemo<Interactable>(() => {
    const gapFrom = () => {
      const { feet } = playerSpot
      const outside = Math.hypot(feet.x, feet.z) > radius
      const gap = Math.hypot(feet.x - center.x, feet.z - center.z)
      const shut = phase.current === "shut" && tunedOpening === 0
      return outside && shut && gap <= reach ? gap : OUT_OF_REACH
    }
    return {
      carrying: () => false,
      gapFrom,
      prompt: () => OPEN_DOOR,
      interact: () => {
        phase.current = "opening"
      },
    }
  }, [center, radius, reach, tunedOpening])
  useInteractable(door)

  useEffect(() => setRoomFogRange(fogStart, fogEnd), [fogStart, fogEnd])

  useEffect(
    () => () => {
      doorSwing.opening = 0
      doorSwing.passable = false
      setRoomFogStrength(0)
      cancelEntryShot()
    },
    [],
  )

  useFrame((_, delta) => {
    const { feet } = playerSpot
    const fromAxis = Math.hypot(feet.x, feet.z)
    const outside = fromAxis > radius
    const atDoorway = Math.hypot(feet.x - center.x, feet.z - center.z) < DOORWAY_HALF_WIDTH
    const ajar = phase.current === "opening" || phase.current === "open"

    if (ajar && wasOutside.current && !outside && atDoorway) {
      cameIn.current = true
      if (!isTimeTrial()) startEntryShot()
      cameInside.emit()
    }
    if (outside) cameIn.current = false
    wasOutside.current = outside

    if (ajar && cameIn.current && fromAxis < radius - slamDepth) phase.current = "slamming"
    if (phase.current === "opening") {
      doorSwing.opening = Math.min(doorSwing.opening + delta / openTime, 1)
      if (doorSwing.opening === 1) phase.current = "open"
    }
    if (phase.current === "slamming") {
      doorSwing.opening = Math.max(doorSwing.opening - delta / slamTime, 0)
      if (doorSwing.opening === 0) phase.current = "shut"
    }
    doorSwing.passable = phase.current === "slamming"

    fog.current = outside ? 1 : Math.max(fog.current - delta / clearTime, 0)
    setRoomFogStrength(stagedShot.weight > 0 ? 0 : fog.current)
  }, INTERACT_PRIORITY)
}
