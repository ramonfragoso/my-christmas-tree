import { valueStore } from "@/events/valueStore"
import { placePlayerAtSpawn, setPlayerSpawn } from "@/player/playerSpawn"
import type { Course } from "./course"

const chosenCourseStore = valueStore<Course | null>(null)

export const chosenCourse = chosenCourseStore.get

export const useChosenCourse = chosenCourseStore.use

export function playCourse(course: Course) {
  chosenCourseStore.set(course)
  setPlayerSpawn(course.spawn.position, course.spawn.yaw, course.fallLimit)
  placePlayerAtSpawn()
}
