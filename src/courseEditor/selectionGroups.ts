import type { Course } from "@/courses/course"
import { changeCourse, currentDraft, type Selection, selectedIndexes } from "./courseDraft"
import { changeItems, type CourseItem, itemsOf } from "./courseItems"
import { selectItems } from "./piecePicking"
import { renameInTriggers } from "./triggerEditing"

export type SelectionGroup = { name: string; members: readonly number[] }

export function selectionGroupsOf(course: Course): SelectionGroup[] {
  const members = new Map<string, number[]>()
  itemsOf(course).forEach((item, index) => {
    for (const name of item.groups ?? []) {
      members.set(name, [...(members.get(name) ?? []), index])
    }
  })
  return [...members]
    .map(([name, indexes]) => ({ name, members: indexes }))
    .sort((one, other) => one.name.localeCompare(other.name, undefined, { numeric: true }))
}

export function isWholeSelection({ members }: SelectionGroup, selection: Selection) {
  if (selection === "spawn" || selection.length !== members.length) return false
  return members.every((index) => selection.includes(index))
}

export function createSelectionGroup() {
  const draft = currentDraft()
  if (!draft || selectedIndexes().length < 2) return null
  const name = nextFreeName(draft.course)
  setMembers(name, selectedIndexes())
  return name
}

export function updateSelectionGroup(name: string) {
  if (selectedIndexes().length > 0) setMembers(name, selectedIndexes())
}

export function deleteSelectionGroup(name: string) {
  setMembers(name, [])
}

export function selectGroup({ members }: SelectionGroup, adding: boolean) {
  selectItems(members, adding)
}

export function renameSelectionGroup(name: string, wanted: string) {
  const draft = currentDraft()
  const renamed = wanted.trim()
  if (!draft || !renamed || renamed === name || isTaken(draft.course, renamed)) return false
  changeCourse((course) => ({
    ...changeItems(course, (item) => ({
      ...item,
      groups: item.groups?.map((group) => (group === name ? renamed : group)),
    })),
    triggers: renameInTriggers(course.triggers, name, renamed),
  }))
  return true
}

function setMembers(name: string, indexes: readonly number[]) {
  const members = new Set(indexes)
  changeEveryItem((item, index) => {
    const others = (item.groups ?? []).filter((group) => group !== name)
    const groups = members.has(index) ? [...others, name] : others
    return { ...item, groups: groups.length > 0 ? groups : undefined }
  })
}

function changeEveryItem(change: (item: CourseItem, index: number) => CourseItem) {
  changeCourse((course) => changeItems(course, change))
}

function nextFreeName(course: Course) {
  let number = 1
  while (isTaken(course, `Group ${number}`)) number += 1
  return `Group ${number}`
}

function isTaken(course: Course, name: string) {
  return itemsOf(course).some((item) => item.groups?.includes(name))
}
