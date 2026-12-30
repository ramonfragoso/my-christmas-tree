import { Vector3, type Vector3Tuple } from "three"
import { type Course, type Piece, type PieceShape, type Prop, rounded } from "@/courses/course"
import type { SurfaceId } from "@/surfaces/surfaceNames"
import { axisFraming, centerAxisView, currentAxisView } from "./axisView"
import { changeCourse, currentDraft, NOTHING, selectedIndexes } from "./courseDraft"
import {
  changeItems,
  copyOfItem,
  type CourseItem,
  isPiece,
  isProp,
  itemsOf,
  withItems,
} from "./courseItems"
import { snapping } from "./editorMode"
import { focusOn, pointInView } from "./flyView"
import { itemBounds } from "./itemBoxes"

export type ItemField = "position" | "rotation" | "size"

export type Axis = 0 | 1 | 2

const ADD_DISTANCE = 5

const DUPLICATE_SHIFT = 1

export const NEW_PIECE_SIZE: Record<PieceShape, Vector3Tuple> = {
  box: [2, 1, 2],
  ramp: [2, 1, 3],
  cylinder: [1, 1, 1],
}

export const SMALLEST_SIDE = 0.05

export const SMALLEST_SCALE = 0.1

const middle = new Vector3()

const ahead = new Vector3()

export function addPiece(shape: PieceShape) {
  const size = NEW_PIECE_SIZE[shape]
  const [x, y, z] = spotAhead(size[1] / 2)
  const piece: Piece = {
    shape,
    position: [x, y, z],
    rotation: [0, 0, 0],
    size: [...size],
  }
  addAndSelect([piece])
}

export function spotAhead(halfHeight: number) {
  const spot = currentAxisView() ? ahead.copy(axisFraming.center) : pointInView(ADD_DISTANCE, ahead)
  return [onGrid(spot.x), rounded(Math.max(spot.y, halfHeight)), onGrid(spot.z)] as const
}

export function addAndSelect(added: readonly CourseItem[]) {
  const draft = currentDraft()
  if (!draft) return
  const pieces = added.filter(isPiece)
  const props = added.filter(isProp)
  const before = draft.course
  const piecesAfter = before.pieces.length + pieces.length
  changeCourse(
    (course) => ({
      ...course,
      pieces: [...course.pieces, ...pieces],
      props: [...course.props, ...props],
    }),
    [
      ...pieces.map((_, index) => before.pieces.length + index),
      ...props.map((_, index) => piecesAfter + before.props.length + index),
    ],
  )
}

export function duplicateSelected() {
  const copies = selectedItems().map(copyBeside)
  if (copies.length > 0) addAndSelect(copies)
}

export function deleteSelected() {
  const doomed = new Set(selectedIndexes())
  if (doomed.size === 0) return
  changeCourse(
    (course) =>
      withItems(
        course,
        itemsOf(course).filter((_, index) => !doomed.has(index)),
      ),
    NOTHING,
  )
}

export function wearSurface(surface: SurfaceId | undefined) {
  changeSelectedPieces((piece) => ({ ...piece, surface }))
}

export function turnSurface() {
  const worn = selectedPieces().filter(({ surface }) => surface)
  if (worn.length === 0) return
  const surfaceTurned = !worn.every((piece) => piece.surfaceTurned)
  changeSelectedPieces((piece) => (piece.surface ? { ...piece, surfaceTurned } : piece))
}

export function setItemValue(index: number, field: ItemField, axis: Axis, value: number) {
  const fitted = field === "size" ? Math.max(value, SMALLEST_SIDE) : value
  changeCourse((course) =>
    changeItems(course, (item, at) => {
      if (at !== index) return item
      if (isPiece(item)) return { ...item, [field]: withAxis(item[field], axis, fitted) }
      if (field === "size") return item
      return { ...item, [field]: withAxis(item[field], axis, fitted) }
    }),
  )
}

export function setSpawnPosition(axis: Axis, value: number) {
  changeCourse((course) => ({
    ...course,
    spawn: { ...course.spawn, position: withAxis(course.spawn.position, axis, value) },
  }))
}

export function setSpawnYaw(yaw: number) {
  changeCourse((course) => ({ ...course, spawn: { ...course.spawn, yaw } }))
}

export function setFallLimit(fallLimit: number) {
  if (fallLimit <= 0) return
  changeCourse((course) => ({ ...course, fallLimit }))
}

export function renameCourse(name: string) {
  const draft = currentDraft()
  if (!draft || draft.course.name === name) return
  changeCourse((course) => ({ ...course, name }))
}

export function focusOnSelection() {
  const draft = currentDraft()
  if (!draft) return
  const items = selectedItems()
  if (draft.selection !== "spawn" && items.length === 0) return
  const target =
    draft.selection === "spawn"
      ? draft.course.spawn.position
      : itemBounds(items).getCenter(middle).toArray()
  focusOn(target)
  centerAxisView(target)
}

export function selectedItems(): CourseItem[] {
  const draft = currentDraft()
  if (!draft) return []
  const items = itemsOf(draft.course)
  return selectedIndexes().map((index) => items[index])
}

export function selectedPieces(): Piece[] {
  return selectedItems().filter(isPiece)
}

export function selectedProps(): Prop[] {
  return selectedItems().filter(isProp)
}

export function changeSelectedProps(change: (prop: Prop) => Prop) {
  changeSelectedItems((item) => (isProp(item) ? change(item) : item))
}

function changeSelectedPieces(change: (piece: Piece) => Piece) {
  changeSelectedItems((item) => (isPiece(item) ? change(item) : item))
}

function changeSelectedItems(change: (item: CourseItem) => CourseItem) {
  const chosen = new Set(selectedIndexes())
  if (chosen.size === 0) return
  changeCourse((course: Course) =>
    changeItems(course, (item, index) => (chosen.has(index) ? change(item) : item)),
  )
}

function copyBeside(item: CourseItem): CourseItem {
  const [x, y, z] = item.position
  return { ...copyOfItem(item), position: [x + DUPLICATE_SHIFT, y, z] }
}

function onGrid(value: number) {
  return rounded(Math.round(value / snapping.move) * snapping.move)
}

function withAxis(values: Vector3Tuple, axis: Axis, value: number): Vector3Tuple {
  const changed: Vector3Tuple = [...values]
  changed[axis] = rounded(value)
  return changed
}
