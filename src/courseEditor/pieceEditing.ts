import type { Vector3Tuple } from "three"
import { type Piece, type PieceShape, rounded } from "@/courses/course"
import { changeCourse, currentDraft } from "./courseDraft"
import { snapping } from "./editorMode"
import { axisFraming, centerAxisView, currentAxisView } from "./axisView"
import { focusOn, pointAhead } from "./flyView"

export type PieceField = "position" | "rotation" | "size"

export type Axis = 0 | 1 | 2

const ADD_DISTANCE = 8

const DUPLICATE_SHIFT = 1

const NEW_PIECE_SIZE: Record<PieceShape, Vector3Tuple> = {
  box: [2, 1, 2],
  ramp: [2, 1, 3],
  cylinder: [1, 1, 1],
}

const SMALLEST_SIDE = 0.05

export function addPiece(shape: PieceShape) {
  const size = NEW_PIECE_SIZE[shape]
  const [x, z] = currentAxisView()
    ? [axisFraming.center.x, axisFraming.center.z]
    : pointAhead(ADD_DISTANCE)
  const piece: Piece = {
    shape,
    position: [onGrid(x), size[1] / 2, onGrid(z)],
    rotation: [0, 0, 0],
    size: [...size],
  }
  addAndSelect(piece)
}

export function duplicateSelected() {
  const piece = selectedPiece()
  if (!piece) return
  const [x, y, z] = piece.position
  addAndSelect({ ...piece, position: [x + DUPLICATE_SHIFT, y, z] })
}

export function deleteSelected() {
  const draft = currentDraft()
  if (!draft || typeof draft.selection !== "number") return
  const doomed = draft.selection
  changeCourse(
    (course) => ({ ...course, pieces: course.pieces.filter((_, index) => index !== doomed) }),
    null,
  )
}

export function setPieceValue(index: number, field: PieceField, axis: Axis, value: number) {
  const fitted = field === "size" ? Math.max(value, SMALLEST_SIDE) : value
  changeCourse((course) => ({
    ...course,
    pieces: course.pieces.map((piece, at) =>
      at === index ? { ...piece, [field]: withAxis(piece[field], axis, fitted) } : piece,
    ),
  }))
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

export function renameCourse(name: string) {
  const draft = currentDraft()
  if (!draft || draft.course.name === name) return
  changeCourse((course) => ({ ...course, name }))
}

export function focusOnSelection() {
  const draft = currentDraft()
  if (!draft || draft.selection === null) return
  const target =
    draft.selection === "spawn"
      ? draft.course.spawn.position
      : draft.course.pieces[draft.selection].position
  focusOn(target)
  centerAxisView(target)
}

export function selectedPiece() {
  const draft = currentDraft()
  if (!draft || typeof draft.selection !== "number") return null
  return draft.course.pieces[draft.selection] ?? null
}

function addAndSelect(piece: Piece) {
  const draft = currentDraft()
  if (!draft) return
  const added = draft.course.pieces.length
  changeCourse((course) => ({ ...course, pieces: [...course.pieces, piece] }), added)
}

function onGrid(value: number) {
  return rounded(Math.round(value / snapping.move) * snapping.move)
}

function withAxis(values: Vector3Tuple, axis: Axis, value: number): Vector3Tuple {
  const changed: Vector3Tuple = [...values]
  changed[axis] = rounded(value)
  return changed
}
