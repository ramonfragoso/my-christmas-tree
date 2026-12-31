import { useFrame } from "@react-three/fiber"
import { useEffect, useRef } from "react"
import { useDoorway } from "@/doors/useDoorway"
import { cameInside } from "@/entrance/entranceMoments"
import { entryShot } from "@/entrance/entryShot"
import { curtain } from "@/gameFlow/gameFlow"
import { roundBegan, roundLeft } from "@/gameFlow/roundEvents"
import { playerSpot } from "@/player/playerSpot"
import { setMusicMix } from "@/sound/audioEngine"
import { bringJukebox, jukeboxPlace, showJukebox, takeJukeboxAway } from "./jukebox"
import { useJukeboxTuning } from "./useJukeboxTuning"

export function useJukeboxArrival() {
  const { radius } = useDoorway()
  const { volume, fadeInTime, fadeOutTime } = useJukeboxTuning()
  const startUnseen = useRef(false)

  useEffect(() => setMusicMix(volume), [volume])

  useEffect(() => {
    const stops = [
      roundBegan.listen(() => {
        startUnseen.current = true
      }),
      cameInside.listen(() => bringJukebox(fadeInTime)),
      roundLeft.listen(() => takeJukeboxAway(fadeOutTime)),
    ]
    return () => stops.forEach((stop) => stop())
  }, [fadeInTime, fadeOutTime])

  useFrame(() => {
    if (startUnseen.current && curtain() === "open") {
      startUnseen.current = false
      const { x, z } = playerSpot.feet
      if (Math.hypot(x, z) < radius) bringJukebox(fadeInTime)
    }
    if (jukeboxPlace() === "arriving" && !entryShot.running) showJukebox()
  })
}
