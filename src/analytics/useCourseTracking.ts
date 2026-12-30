import { useFrame } from "@react-three/fiber"
import { useEffect, useRef } from "react"
import { useDoorway } from "@/doors/useDoorway"
import { cameInside } from "@/entrance/entranceMoments"
import { playerSpawn } from "@/player/playerSpawn"
import { playerSpot } from "@/player/playerSpot"
import { firmFooting } from "./firmFooting"
import { rounded } from "./measures"
import { playRecord, playStarted, trackPlay } from "./playRecord"

const MILESTONES = [25, 50, 75, 90]

const PERCENT = 100

const AT_SPAWN = 3

type Way = { length: number; milestone: number; hasStarted: boolean }

export function useCourseTracking() {
  const { center, radius } = useDoorway()
  const way = useRef<Way | null>(null)

  useEffect(() => {
    const stopStarted = playStarted.listen((record) => {
      const { x, z } = playerSpawn.feet
      const startsOutside = record.course !== null && Math.hypot(x, z) > radius
      way.current = startsOutside
        ? { length: Math.hypot(x - center.x, z - center.z), milestone: 0, hasStarted: false }
        : null
      record.progress = startsOutside ? 0 : null
    })
    const stopCameInside = cameInside.listen(() => {
      const record = playRecord()
      if (!record || !way.current || record.completed) return
      record.completed = true
      record.progress = 1
      trackPlay("course_completed")
    })
    return () => {
      stopStarted()
      stopCameInside()
    }
  }, [center, radius])

  useFrame(() => {
    const { feet, grounded } = playerSpot
    if (!grounded) return
    firmFooting.copy(feet)
    const record = playRecord()
    if (!record || !way.current || record.completed) return
    way.current.hasStarted ||= feet.distanceTo(playerSpawn.feet) < AT_SPAWN
    if (!way.current.hasStarted) return
    const left = Math.hypot(feet.x - center.x, feet.z - center.z)
    record.progress = Math.max(record.progress ?? 0, 1 - left / way.current.length)
    const next = MILESTONES[way.current.milestone]
    if (next === undefined || record.progress * PERCENT < next) return
    way.current.milestone += 1
    trackPlay("course_progressed", { milestone: next, height: rounded(feet.y) })
  })
}
