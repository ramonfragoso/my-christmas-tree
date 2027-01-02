import { useEffect } from "react"
import type { Course } from "@/courses/course"
import { roundBegan, roundLeft } from "@/gameFlow/roundEvents"
import { isTimeTrial } from "@/gameMode/gameMode"
import { placePlayerAtSpawn } from "@/player/playerSpawn"
import { forgetCheckpoint, keepCheckpoint, keptCheckpoint } from "./checkpointMemory"
import { checkpointLost, currentSpawn, moveSpawn, savedCheckpoint } from "./savedCheckpoint"

export function useKeptCheckpoint(course: Course | null) {
  useEffect(() => {
    if (!course) return
    const stops = [
      savedCheckpoint.listen((saved) => {
        if (!saved || saved.restored || isTimeTrial()) return
        const at = course.props[saved.index].position
        keepCheckpoint({ course: course.name, at, respawn: saved.respawn })
      }),
      roundBegan.listen(() => {
        if (!isTimeTrial()) returnToKept(course)
      }),
      roundLeft.listen((leftBy) => {
        if (leftBy === "restart" && !isTimeTrial()) forgetCheckpoint()
      }),
      checkpointLost.listen(() => {
        if (!isTimeTrial()) forgetCheckpoint()
      }),
    ]
    return () => stops.forEach((stop) => stop())
  }, [course])
}

function returnToKept(course: Course) {
  const kept = keptCheckpoint()
  if (kept?.course !== course.name) return
  const index = course.props.findIndex(
    ({ kind, position }) =>
      kind === "checkpoint" && position.every((value, axis) => value === kept.at[axis]),
  )
  if (index < 0) return
  const courseSpawn = currentSpawn()
  moveSpawn(kept.respawn)
  placePlayerAtSpawn()
  savedCheckpoint.set({
    index,
    respawn: kept.respawn,
    courseSpawn,
    restored: true,
  })
}
