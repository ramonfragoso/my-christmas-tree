import { useCallback, useEffect, useLayoutEffect, useRef } from "react"
import {
  type Box3,
  type Camera,
  MathUtils,
  Object3D,
  Quaternion,
  Vector3,
  type Vector3Tuple,
} from "three"
import type { TransformControls } from "three-stdlib"
import { type Course, rounded, roundedTriple } from "@/courses/course"
import { isResizable } from "@/props/propKinds"
import { beginDrag, type CourseDraft, currentDraft, dragCourse } from "./courseDraft"
import { changeItems, type CourseItem, isProp, itemAt, itemsOf } from "./courseItems"
import { type GizmoMode, type Pivot, snapping } from "./editorMode"
import { changedItem, keepItemsSolid, type SizeableAxes, sizeableAxes } from "./groupTransform"
import { boxOfItem, type ItemBox, itemBounds } from "./itemBoxes"
import { SMALLEST_SCALE, SMALLEST_SIDE } from "./pieceEditing"
import { gizmoGrip } from "./piecePicking"
import { type MovableAxes, snapNearby } from "./proximitySnap"
import { flashSide } from "./snapFlash"

type GroupGrip = { items: readonly CourseItem[]; start: Object3D; bounds: Box3 }

export type MoveSnap = { grid: boolean; nearby: boolean }

const EVENLY = "XYZ"

const AXIS_HANDLE = /^[XYZ]{1,2}$/

const AXIS_LETTERS = ["X", "Y", "Z"]

const ALONG_THE_VIEW = 0.999

const SHOWN_LAYER = 0

const UNTURNED = new Quaternion()

const facing = new Vector3()

const offset = new Vector3()

const factor = new Vector3()

const turn = new Quaternion()

const middle = new Vector3()

const spread = new Vector3()

const looking = new Vector3()

export function useEditorGizmo(draft: CourseDraft | null, pivot: Pivot, mode: GizmoMode) {
  const target = useRef<Object3D>(null!)
  const groupGrip = useRef<GroupGrip | null>(null)
  const selection = draft?.selection

  const place = useCallback(() => {
    const current = currentDraft()
    if (!current || groupGrip.current) return
    placeTarget(target.current, current, { pivot, mode })
  }, [pivot, mode])

  useLayoutEffect(place, [place, draft])

  const startDrag = useCallback(() => {
    gizmoGrip.busy = true
    beginDrag()
    const current = currentDraft()
    if (!current || current.selection === "spawn" || current.selection.length < 2) return
    const items = itemsOf(current.course)
    groupGrip.current = {
      items,
      start: target.current.clone(),
      bounds: itemBounds(current.selection.map((index) => items[index])),
    }
  }, [])

  const finishDrag = useCallback(() => {
    groupGrip.current = null
    place()
  }, [place])

  useEffect(
    () => () => {
      groupGrip.current = null
    },
    [selection],
  )

  const followGizmo = useCallback(
    (controls: TransformControls | null, mode: GizmoMode, moveSnap: MoveSnap) => {
      const object = target.current
      const current = currentDraft()
      if (!selection || !current) return
      if (mode === "translate") {
        snapMove(object, current, groupGrip.current, movableAxesOf(controls), moveSnap)
      }
      if (selection === "spawn") {
        dragCourse((dragged) => withSpawnFrom(dragged, object))
      } else if (groupGrip.current) {
        const items = withGroupFrom(groupGrip.current, {
          object,
          selection,
          pivot,
          evenly: isEvenDrag(controls) || groupGrip.current.items.some(isProp),
        })
        dragCourse((dragged) => ({ ...dragged, ...splitItems(dragged, items) }))
      } else if (selection.length === 1) {
        dragCourse((dragged) => withItemFrom(dragged, selection[0], object))
      }
    },
    [selection, pivot],
  )

  return {
    target,
    startDrag,
    finishDrag,
    followGizmo,
  }
}

export function isEvenDrag(controls: TransformControls | null) {
  const { axis } = (controls ?? {}) as { axis?: string | null }
  return axis?.startsWith(EVENLY) ?? false
}

export function gizmoModeFor(mode: GizmoMode, draft: CourseDraft | null): GizmoMode {
  if (mode !== "scale" || !draft) return mode
  const { selection, course } = draft
  if (selection === "spawn") return "translate"
  const onlyOneSize = selection.every((index) => {
    const item = itemAt(course, index)
    return isProp(item) && !isResizable(item.kind)
  })
  return selection.length > 0 && onlyOneSize ? "translate" : mode
}

export function gizmoAxes(draft: CourseDraft | null, mode: GizmoMode, pivot: Pivot): SizeableAxes {
  if (mode !== "scale" || !draft || draft.selection === "spawn") {
    return { x: true, y: true, z: true }
  }
  const items = draft.selection.map((index) => itemAt(draft.course, index))
  if (items.length > 1) return sizeableAxes(items, pivot === "center")
  const only = items[0]
  if (!only || isProp(only)) return { x: false, y: false, z: false }
  return { x: true, y: true, z: only.shape !== "cylinder" }
}

export function showHandles(controls: TransformControls, { x, y, z }: SizeableAxes) {
  const hidden = `${x ? "" : "X"}${y ? "" : "Y"}${z ? "" : "Z"}`
  controls.traverse((handle) => {
    if (!AXIS_HANDLE.test(handle.name)) return
    if ([...handle.name].some((axis) => hidden.includes(axis))) handle.layers.disableAll()
    else handle.layers.set(SHOWN_LAYER)
  })
}

function snapMove(
  object: Object3D,
  { course, selection }: CourseDraft,
  group: GroupGrip | null,
  movable: MovableAxes,
  { grid, nearby }: MoveSnap,
) {
  const nearbySnap =
    nearby && selection !== "spawn" && selection.length > 0
      ? snapNearby(
          movingBox(object, course, selection, group),
          neighbourBoxes(course, selection),
          movable,
          snapping.nearby,
        )
      : null
  flashSide(nearbySnap?.met ?? null, nearbySnap?.metKey ?? "")
  const position = object.position
  for (let axis = 0; axis < 3; axis++) {
    if (!movable[axis]) continue
    if (nearbySnap?.snapped[axis]) {
      position.setComponent(axis, position.getComponent(axis) + nearbySnap.shift.getComponent(axis))
    } else if (grid) {
      position.setComponent(axis, onGrid(position.getComponent(axis)))
    }
  }
  object.updateMatrixWorld()
}

function movableAxesOf(controls: TransformControls | null): MovableAxes {
  const { axis, camera } = (controls ?? {}) as { axis?: string | null; camera?: Camera }
  const letters = axis ?? EVENLY
  if (letters === EVENLY && camera) camera.getWorldDirection(looking)
  const movable = (index: number) =>
    letters === EVENLY
      ? !camera || Math.abs(looking.getComponent(index)) < ALONG_THE_VIEW
      : letters.includes(AXIS_LETTERS[index])
  return [movable(0), movable(1), movable(2)]
}

function movingBox(
  object: Object3D,
  course: Course,
  selection: readonly number[],
  group: GroupGrip | null,
): ItemBox {
  if (group) {
    group.bounds.getCenter(middle).add(offset.copy(object.position).sub(group.start.position))
    group.bounds.getSize(spread).multiplyScalar(0.5)
    return { center: middle.clone(), half: spread.clone(), turn: UNTURNED }
  }
  const box = boxOfItem(itemAt(course, selection[0]))
  box.center.copy(object.position)
  return box
}

function neighbourBoxes(course: Course, selection: readonly number[]) {
  const chosen = new Set(selection)
  return itemsOf(course).flatMap((item, index) => (chosen.has(index) ? [] : [boxOfItem(item)]))
}

function onGrid(value: number) {
  return Math.round(value / snapping.move) * snapping.move
}

type TargetPlacing = { pivot: Pivot; mode: GizmoMode }

function placeTarget(
  object: Object3D,
  { course, selection }: CourseDraft,
  { pivot, mode }: TargetPlacing,
) {
  if (selection === "spawn") {
    object.position.fromArray(course.spawn.position)
    object.rotation.set(0, MathUtils.degToRad(course.spawn.yaw), 0)
    object.scale.set(1, 1, 1)
  } else if (selection.length === 1) {
    const item = itemAt(course, selection[0])
    object.position.fromArray(item.position)
    object.rotation.set(...radians(item.rotation))
    if (isProp(item)) object.scale.setScalar(item.scale)
    else object.scale.fromArray(item.size)
  } else if (selection.length > 1) {
    const items = selection.map((index) => itemAt(course, index))
    const bounds = itemBounds(items)
    bounds.getCenter(object.position)
    if (mode === "rotate") object.rotation.set(...radians(sharedRotation(items)))
    else object.rotation.set(0, 0, 0)
    if (pivot === "center") bounds.getSize(object.scale)
    else object.scale.set(1, 1, 1)
  }
  object.updateMatrixWorld()
}

function sharedRotation(items: readonly CourseItem[]): Vector3Tuple {
  const counts = new Map<string, number>()
  let shared = items[items.length - 1].rotation
  let most = 0
  for (const item of [...items].reverse()) {
    const key = item.rotation.join()
    const count = (counts.get(key) ?? 0) + 1
    counts.set(key, count)
    if (count > most) {
      most = count
      shared = item.rotation
    }
  }
  return shared
}

type GroupDrag = {
  object: Object3D
  selection: readonly number[]
  pivot: Pivot
  evenly: boolean
}

function withGroupFrom({ items, start }: GroupGrip, drag: GroupDrag) {
  const { object, selection, pivot, evenly } = drag
  const chosen = new Set(selection)
  factor.copy(object.scale).divide(start.scale)
  if (evenly) factor.setScalar(factor.getComponent(longestSide(start.scale)))
  keepItemsSolid(
    factor,
    selection.map((index) => items[index]),
  )
  const change = {
    center: pivot === "center" ? start.position : null,
    offset: offset.copy(object.position).sub(start.position),
    turn: turn.copy(start.quaternion).invert().premultiply(object.quaternion),
    factor,
  }
  return items.map((item, index) => (chosen.has(index) ? changedItem(item, change) : item))
}

function splitItems(course: Course, items: readonly CourseItem[]) {
  const pieceCount = course.pieces.length
  return {
    pieces: items.slice(0, pieceCount) as Course["pieces"],
    props: items.slice(pieceCount) as Course["props"],
  }
}

function longestSide({ x, y, z }: Vector3) {
  if (x >= y && x >= z) return 0
  return y >= z ? 1 : 2
}

function withItemFrom(course: Course, index: number, object: Object3D): Course {
  const { x, y, z } = object.rotation
  const position = roundedTriple(object.position.toArray())
  const rotation = roundedTriple(degrees([x, y, z]))
  return changeItems(course, (item, at) => {
    if (at !== index) return item
    if (isProp(item)) {
      const scale = isResizable(item.kind)
        ? rounded(Math.max(Math.abs(object.scale.x), SMALLEST_SCALE))
        : item.scale
      return {
        ...item,
        position,
        rotation,
        scale,
      }
    }
    const size: Vector3Tuple = [
      Math.max(Math.abs(object.scale.x), SMALLEST_SIDE),
      Math.max(Math.abs(object.scale.y), SMALLEST_SIDE),
      Math.max(Math.abs(object.scale.z), SMALLEST_SIDE),
    ]
    return {
      ...item,
      position,
      rotation,
      size: roundedTriple(item.shape === "cylinder" ? [size[0], size[1], size[0]] : size),
    }
  })
}

function withSpawnFrom(course: Course, object: Object3D): Course {
  facing.set(0, 0, -1).applyQuaternion(object.quaternion)
  const yaw = MathUtils.radToDeg(Math.atan2(-facing.x, -facing.z))
  return {
    ...course,
    spawn: { position: roundedTriple(object.position.toArray()), yaw: rounded(yaw) },
  }
}

function radians([x, y, z]: Vector3Tuple): Vector3Tuple {
  return [MathUtils.degToRad(x), MathUtils.degToRad(y), MathUtils.degToRad(z)]
}

function degrees([x, y, z]: Vector3Tuple): Vector3Tuple {
  return [MathUtils.radToDeg(x), MathUtils.radToDeg(y), MathUtils.radToDeg(z)]
}
