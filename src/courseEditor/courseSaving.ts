import type { SavedCourse } from "@/courses/course"
import { valueStore } from "@/events/valueStore"
import { currentDraft, markSaved } from "./courseDraft"

const savedCoursesStore = valueStore<readonly SavedCourse[]>([])

const activeSlugStore = valueStore<string | null>(null)

const saveStatusStore = valueStore("")

export const useSavedCourses = savedCoursesStore.use

export const savedCourses = savedCoursesStore.get

export const setSavedCourses = savedCoursesStore.set

export const useActiveSlug = activeSlugStore.use

export const setActiveSlug = activeSlugStore.set

export const useSaveStatus = saveStatusStore.use

export const showStatus = saveStatusStore.set

export async function saveDraft() {
  const draft = currentDraft()
  if (!draft) return
  const { slug, course } = draft
  showStatus("Saving…")
  try {
    const response = await fetch(`/api/courses/${slug}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(course),
    })
    if (!response.ok) throw new Error(await response.text())
  } catch (error) {
    showStatus(`Not saved: ${error instanceof Error ? error.message : String(error)}`)
    return
  }
  markSaved(course)
  const others = savedCoursesStore.get().filter((saved) => saved.slug !== slug)
  savedCoursesStore.set([...others, { slug, course }])
  showStatus(`Saved ${timeNow()}`)
}

export async function makeActive(slug: string) {
  if (!savedCoursesStore.get().some((saved) => saved.slug === slug)) {
    showStatus("Save the Course first")
    return
  }
  try {
    const response = await fetch("/api/active-course", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug }),
    })
    if (!response.ok) throw new Error(await response.text())
  } catch (error) {
    showStatus(`Not active: ${error instanceof Error ? error.message : String(error)}`)
    return
  }
  activeSlugStore.set(slug)
  showStatus("Play starts this Course")
}

function timeNow() {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  })
}
