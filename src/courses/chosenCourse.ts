import { valueStore } from "@/events/valueStore"
import type { Vector3Tuple } from "three"
import { DEFAULT_SPAWN_FEET, placePlayerAtSpawn, setPlayerSpawn } from "@/player/playerSpawn"
import type { Course } from "./course"

const AHEAD = 0

const [SPAWN_X, , SPAWN_Z] = DEFAULT_SPAWN_FEET

const BY_THE_TREE: Vector3Tuple = [SPAWN_X, 0, SPAWN_Z]

const chosenCourseStore = valueStore<Course | null>(null)

const roundStore = valueStore(0)

export const chosenCourse = chosenCourseStore.get

export const useChosenCourse = chosenCourseStore.use

export const useCourseRound = roundStore.use

export const setCourse = chosenCourseStore.set

export function putCourseBack() {
  roundStore.set(roundStore.get() + 1)
}

export function enterCourse() {
  const course = chosenCourseStore.get()
  if (course) setPlayerSpawn(course.spawn.position, course.spawn.yaw, course.fallLimit)
  else setPlayerSpawn(DEFAULT_SPAWN_FEET, AHEAD)
  placePlayerAtSpawn()
}

export function standByTree() {
  setPlayerSpawn(BY_THE_TREE, AHEAD)
  placePlayerAtSpawn()
}
