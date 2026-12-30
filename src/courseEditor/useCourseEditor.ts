import { useEffect } from "react"
import type { SavedCourse } from "@/courses/course"
import { freezePlayer } from "@/player/playerSpawn"
import { setActiveSlug, setSavedCourses } from "./courseSaving"
import { useEditorShortcuts } from "./useEditorShortcuts"

export function useCourseEditor(courses: readonly SavedCourse[], activeSlug: string | null) {
  useEditorShortcuts()

  useEffect(() => setSavedCourses(courses), [courses])

  useEffect(() => setActiveSlug(activeSlug), [activeSlug])

  useEffect(() => {
    freezePlayer(true)
    return () => freezePlayer(false)
  }, [])
}
