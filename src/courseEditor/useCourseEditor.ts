import { useEffect } from "react"
import type { SavedCourse } from "@/courses/course"
import { freezePlayer } from "@/player/playerSpawn"
import { setSavedCourses } from "./courseSaving"
import { useEditorShortcuts } from "./useEditorShortcuts"

export function useCourseEditor(courses: readonly SavedCourse[]) {
  useEditorShortcuts()

  useEffect(() => setSavedCourses(courses), [courses])

  useEffect(() => {
    freezePlayer(true)
    return () => freezePlayer(false)
  }, [])
}
