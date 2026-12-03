import type { Course } from "@/courses/course"
import { valueStore } from "@/events/valueStore"

export type Selection = number | "spawn" | null

export type CourseDraft = {
  slug: string
  course: Course
  selection: Selection
  dirty: boolean
}

type CourseChange = (course: Course) => Course

const HISTORY_LIMIT = 200

const draftStore = valueStore<CourseDraft | null>(null)

const history = {
  past: [] as Course[],
  future: [] as Course[],
  dragStart: null as Course | null,
}

export const useCourseDraft = draftStore.use

export const currentDraft = draftStore.get

export function openDraft(slug: string, course: Course) {
  history.past = []
  history.future = []
  history.dragStart = null
  draftStore.set({
    slug,
    course,
    selection: null,
    dirty: false,
  })
}

export function select(selection: Selection) {
  const draft = draftStore.get()
  if (!draft || draft.selection === selection) return
  draftStore.set({ ...draft, selection })
}

export function changeCourse(change: CourseChange, selection?: Selection) {
  const draft = draftStore.get()
  if (!draft) return
  remember(draft.course)
  history.future = []
  replaceCourse(draft, change(draft.course), selection)
}

export function beginDrag() {
  history.dragStart = draftStore.get()?.course ?? null
}

export function dragCourse(change: CourseChange) {
  const draft = draftStore.get()
  if (!draft) return
  if (history.dragStart) {
    remember(history.dragStart)
    history.future = []
    history.dragStart = null
  }
  replaceCourse(draft, change(draft.course))
}

export function undo() {
  const draft = draftStore.get()
  const previous = history.past.pop()
  if (!draft || !previous) return
  history.future.push(draft.course)
  replaceCourse(draft, previous)
}

export function redo() {
  const draft = draftStore.get()
  const next = history.future.pop()
  if (!draft || !next) return
  history.past.push(draft.course)
  replaceCourse(draft, next)
}

export function canUndo() {
  return history.past.length > 0
}

export function canRedo() {
  return history.future.length > 0
}

export function markSaved(course: Course) {
  const draft = draftStore.get()
  if (!draft) return
  draftStore.set({ ...draft, dirty: draft.course !== course })
}

function remember(course: Course) {
  history.past.push(course)
  if (history.past.length > HISTORY_LIMIT) history.past.shift()
}

function replaceCourse(draft: CourseDraft, course: Course, selection = draft.selection) {
  draftStore.set({
    ...draft,
    course,
    selection: stillThere(selection, course),
    dirty: true,
  })
}

function stillThere(selection: Selection, course: Course): Selection {
  if (typeof selection === "number" && selection >= course.pieces.length) return null
  return selection
}
