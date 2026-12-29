import type { Course } from "@/courses/course"
import { valueStore } from "@/events/valueStore"
import { itemsOf } from "./courseItems"

export type Selection = readonly number[] | "spawn"

export type CourseDraft = {
  slug: string
  course: Course
  selection: Selection
  dirty: boolean
}

type CourseChange = (course: Course) => Course

export const NOTHING: Selection = []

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
    selection: NOTHING,
    dirty: false,
  })
}

export function select(selection: Selection) {
  const draft = draftStore.get()
  if (!draft || draft.selection === selection) return
  draftStore.set({ ...draft, selection })
}

export function selectedIndexes(): readonly number[] {
  const selection = draftStore.get()?.selection ?? NOTHING
  return selection === "spawn" ? [] : selection
}

export function changeCourse(change: CourseChange, selection?: Selection) {
  const draft = draftStore.get()
  if (!draft) return
  remember(draft.course)
  history.future = []
  replaceCourse(draft, change(draft.course))
  if (selection) select(selection)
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

export function rewindTo(course: Course) {
  const draft = draftStore.get()
  history.dragStart = null
  if (!draft || draft.course === course) return
  const at = history.past.lastIndexOf(course)
  if (at !== -1) history.past.length = at
  replaceCourse(draft, course)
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

function replaceCourse(draft: CourseDraft, course: Course) {
  draftStore.set({
    ...draft,
    course,
    selection: followItems(draft.selection, draft.course, course),
    dirty: true,
  })
}

function followItems(selection: Selection, before: Course, after: Course): Selection {
  if (selection === "spawn") return selection
  const sameCounts =
    before.pieces.length === after.pieces.length && before.props.length === after.props.length
  if (sameCounts) return selection
  const items = itemsOf(before)
  const chosen = new Set(selection.map((index) => items[index]))
  return itemsOf(after).flatMap((item, index) => (chosen.has(item) ? [index] : []))
}
