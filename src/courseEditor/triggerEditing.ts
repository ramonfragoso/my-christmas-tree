import { Euler, MathUtils, Quaternion, Vector3, type Vector3Tuple } from "three"
import { type Course, type GroupMove, roundedTriple, type Trigger } from "@/courses/course"
import { valueStore } from "@/events/valueStore"
import { movedPoint, movedTurn, radians } from "@/triggers/hinge"
import { topplePreviews } from "@/triggers/topplePreview"
import { changeCourse, currentDraft, rewindTo, select } from "./courseDraft"
import { type CourseItem, changeItems, itemsOf } from "./courseItems"
import { setGizmoMode, setPivot } from "./editorMode"

export type EndPose = { trigger: number; start: Course; members: readonly number[] }

export const NO_MOVE: GroupMove = { rotation: [0, 0, 0], offset: [0, 0, 0] }

const endPoseStore = valueStore<EndPose | null>(null)

export const useEndPose = endPoseStore.use

export const currentEndPose = endPoseStore.get

const angles = new Euler()

const startTurn = new Quaternion()

const endTurn = new Quaternion()

const startMiddle = new Vector3()

const endMiddle = new Vector3()

const point = new Vector3()

export function addTrigger(whenGroup: string, thenGroup: string) {
  const trigger: Trigger = {
    when: { condition: "targets-hit", group: whenGroup },
    then: { action: "topple", group: thenGroup, move: NO_MOVE },
  }
  changeCourse((course) => ({ ...course, triggers: [...course.triggers, trigger] }))
}

export function deleteTrigger(index: number) {
  changeCourse((course) => ({
    ...course,
    triggers: course.triggers.filter((_, at) => at !== index),
  }))
}

export function renameInTriggers(triggers: readonly Trigger[], name: string, renamed: string) {
  const follow = (group: string) => (group === name ? renamed : group)
  return triggers.map(({ when, then }) => ({
    when: { ...when, group: follow(when.group) },
    then: { ...then, group: follow(then.group) },
  }))
}

export function membersOf(course: Course, group: string) {
  return itemsOf(course).flatMap((item, index) => (item.groups?.includes(group) ? [index] : []))
}

export function hasMove({ rotation, offset }: GroupMove) {
  return [...rotation, ...offset].some((value) => value !== 0)
}

export function previewTopple(index: number) {
  const trigger = currentDraft()?.course.triggers[index]
  if (trigger && hasMove(trigger.then.move)) topplePreviews.emit(trigger.then)
}

export function enterEndPose(index: number) {
  const draft = currentDraft()
  const trigger = draft?.course.triggers[index]
  if (!draft || !trigger || endPoseStore.get()) return
  const members = membersOf(draft.course, trigger.then.group)
  if (members.length === 0) return
  endPoseStore.set({ trigger: index, start: draft.course, members })
  if (hasMove(trigger.then.move)) {
    const chosen = new Set(members)
    changeCourse((course) =>
      changeItems(course, (item, at) => (chosen.has(at) ? moved(item, trigger.then.move) : item)),
    )
  }
  setPivot("center")
  setGizmoMode("rotate")
  select(members)
}

export function finishEndPose() {
  const endPose = endPoseStore.get()
  const draft = currentDraft()
  endPoseStore.set(null)
  if (!endPose || !draft) return
  const { start, members, trigger } = endPose
  const move = moveBetween(itemsOf(start), itemsOf(draft.course), members)
  const startItems = itemsOf(start)
  const chosen = new Set(members)
  const finished = changeItems(draft.course, (item, at) =>
    chosen.has(at) && startItems[at] ? keepPlace(item, startItems[at]) : item,
  )
  const triggers = finished.triggers.map((each, at) =>
    at === trigger ? { ...each, then: { ...each.then, move } } : each,
  )
  rewindTo(start)
  changeCourse(() => ({ ...finished, triggers }), members)
}

export function cancelEndPose() {
  const endPose = endPoseStore.get()
  endPoseStore.set(null)
  if (endPose) rewindTo(endPose.start)
}

export function moveBetween(
  before: readonly CourseItem[],
  after: readonly CourseItem[],
  members: readonly number[],
): GroupMove {
  const first = members.find((index) => before[index] && after[index])
  if (first === undefined) return NO_MOVE
  turnOf(before[first].rotation, startTurn)
  turnOf(after[first].rotation, endTurn)
  const turn = endTurn.multiply(startTurn.invert())
  middleOf(before, members, startMiddle)
  middleOf(after, members, endMiddle)
  const offset = endMiddle.sub(startMiddle.applyQuaternion(turn))
  angles.setFromQuaternion(turn)
  return {
    rotation: roundedTriple([angles.x, angles.y, angles.z].map(MathUtils.radToDeg) as Vector3Tuple),
    offset: roundedTriple(offset.toArray()),
  }
}

function moved(item: CourseItem, move: GroupMove): CourseItem {
  const position = movedPoint(move, point.fromArray(item.position), new Vector3())
  const turn = movedTurn(move, turnOf(item.rotation, startTurn), endTurn)
  angles.setFromQuaternion(turn)
  return {
    ...item,
    position: roundedTriple(position.toArray()),
    rotation: roundedTriple([angles.x, angles.y, angles.z].map(MathUtils.radToDeg) as Vector3Tuple),
  }
}

function keepPlace(item: CourseItem, start: CourseItem): CourseItem {
  return { ...item, position: start.position, rotation: start.rotation }
}

function middleOf(items: readonly CourseItem[], members: readonly number[], out: Vector3) {
  out.set(0, 0, 0)
  const present = members.filter((index) => items[index])
  for (const index of present) out.add(point.fromArray(items[index].position))
  return out.divideScalar(Math.max(present.length, 1))
}

function turnOf(rotation: Vector3Tuple, out: Quaternion) {
  angles.set(...radians(rotation))
  return out.setFromEuler(angles)
}
