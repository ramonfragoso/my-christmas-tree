import { useFrame } from "@react-three/fiber"
import { useEffect, useRef } from "react"
import { fellPastLimit } from "@/player/playerMoments"
import { playerSpot } from "@/player/playerSpot"
import { checkpointLost, moveSpawn, savedCheckpoint } from "./savedCheckpoint"

export function useLostCheckpoint() {
  const fellWithoutLanding = useRef(false)

  useFrame(() => {
    if (playerSpot.grounded || playerSpot.hanging) fellWithoutLanding.current = false
  })

  useEffect(
    () =>
      fellPastLimit.listen(() => {
        const saved = savedCheckpoint.get()
        if (saved && fellWithoutLanding.current) {
          moveSpawn(saved.courseSpawn)
          savedCheckpoint.set(null)
          checkpointLost.emit()
        }
        fellWithoutLanding.current = true
      }),
    [],
  )
}
