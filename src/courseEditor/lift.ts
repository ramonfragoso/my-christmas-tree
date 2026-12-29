import { type Camera, Euler, MathUtils, Quaternion, Vector3, type Vector3Tuple } from "three"
import { type Course, type Spawn, rounded, roundedTriple } from "@/courses/course"
import { valueStore } from "@/events/valueStore"
import { PLAYER_HEIGHT } from "@/player/playerSpot"
import { isResizable } from "@/props/propKinds"
import { type AddChoice, addChoice } from "./addPicker"
import {
  beginDrag,
  type CourseDraft,
  currentDraft,
  dragCourse,
  NOTHING,
  rewindTo,
  select,
  selectedIndexes,
} from "./courseDraft"
import { changeItems, type CourseItem, isProp, itemsOf } from "./courseItems"
import type { Aimed, AimHit, AimSkip } from "./editorAim"
import { snapping } from "./editorMode"
import { changedItem } from "./groupTransform"
import { boxOfItem, type ItemBox, itemBounds, turnOf } from "./itemBoxes"
import { neighbourBoxesOf, restingPlace, snapPlace } from "./liftPlacement"
import { addAndSelect, deleteSelected, SMALLEST_SCALE, SMALLEST_SIDE } from "./pieceEditing"
import { type AimRay, spawnBox } from "./rayHits"
import { flashSide } from "./snapFlash"
import type { MoveSnap } from "./useEditorGizmo"

type Lift = {
  slug: string
  indexes: readonly number[]
  templates: readonly CourseItem[]
  spawn: Spawn | null
  pivot: Vector3
  turn: Quaternion
  raise: number
  reach: number
  before: Course
  added: boolean
  written: string
}

type LiftStart = Pick<Lift, "indexes" | "templates" | "spawn" | "reach" | "before">

export type LiftView = { templates: readonly CourseItem[]; spawn: boolean; floating: boolean }

const ADD_REACH = 5

const SHORTEST_REACH = 1

const PUSH_STEP = 0.5

const SCALE_STEP = 0.1

const YAW_ORDER = "YXZ"

const HALF = 0.5

const LOOKING_STRAIGHT_DOWN = 1e-6

const STANDING_ON_ITS_CUP: Vector3Tuple = [-90, 0, 0]

const UP = new Vector3(0, 1, 0)

const UNSCALED = new Vector3(1, 1, 1)

const UNMOVED = new Vector3()

const LOCAL_AXES = [new Vector3(1, 0, 0), new Vector3(0, 1, 0), new Vector3(0, 0, 1)]

const step = new Quaternion()

const right = new Vector3()

const angles = new Euler()

const liftStore = valueStore<LiftView | null>(null)

export const useLift = liftStore.use

export const liftView = liftStore.get

let lift: Lift | null = null

export function isLifting() {
  return lift !== null
}

export function liftedSkip(): AimSkip {
  return { items: new Set(lift?.indexes ?? []), spawn: Boolean(lift?.spawn) }
}

export function liftAimed(aimed: Aimed, distance: number) {
  const draft = currentDraft()
  if (!draft) return
  if (aimed === "spawn") {
    select("spawn")
    begin(draft, {
      indexes: [],
      templates: [],
      spawn: { ...draft.course.spawn },
      reach: distance,
      before: draft.course,
    })
    return
  }
  const indexes = withMarked(aimed)
  select(indexes)
  beginItems(indexes, distance, draft.course)
}

export function liftCopies(aimed: number, distance: number) {
  const draft = currentDraft()
  if (!draft) return
  const items = itemsOf(draft.course)
  addAndSelect(withMarked(aimed).map((index) => copyOf(items[index])))
  beginItems(selectedIndexes(), distance, draft.course)
}

export function liftAdded(choice: AddChoice) {
  const draft = currentDraft()
  if (!draft) return
  addChoice(choice)
  beginItems(selectedIndexes(), ADD_REACH, draft.course)
}

export function deleteAimed(aimed: number) {
  select(withMarked(aimed))
  deleteSelected()
}

export function followAim(hit: AimHit | null, ray: AimRay, snap: MoveSnap) {
  const draft = currentDraft()
  if (!lift || !draft) return
  if (!stillThere(lift, draft)) {
    dropLift()
    return
  }
  const box = movingBox(lift)
  const placement = restingPlace(box, hit, ray, lift.reach)
  placement.center.y += lift.raise
  const neighbours = lift.spawn ? [] : neighbourBoxesOf(draft.course, lift.indexes)
  const snapped = snapPlace(box, placement, neighbours, {
    grid: snap.grid,
    nearby: snap.nearby && !lift.spawn,
  })
  flashSide(snapped.met, snapped.metKey)
  write(lift, snapped.center.sub(box.center))
  showLift(lift, hit === null)
}

export function placeLift() {
  if (!lift) return
  dropLift()
  select(NOTHING)
}

export function cancelLift() {
  if (!lift) return
  const { before } = lift
  dropLift()
  rewindTo(before)
  select(NOTHING)
}

export function deleteLift() {
  if (!lift || lift.spawn) return
  const { before, indexes, added } = lift
  dropLift()
  rewindTo(before)
  if (added) return
  select(indexes)
  deleteSelected()
}

export function stampLift() {
  const draft = currentDraft()
  if (!lift || lift.spawn || !draft) return
  const items = itemsOf(draft.course)
  const placed = lift.indexes.map((index) => items[index])
  const { raise, reach } = lift
  dropLift()
  addAndSelect(placed.map(copyOf))
  beginItems(selectedIndexes(), reach, draft.course)
  if (lift) lift.raise = raise
}

export function turnLift(sideways: number, away: number, camera: Camera) {
  if (!lift) return
  const angle = MathUtils.degToRad(snapping.turn)
  if (sideways !== 0) lift.turn.premultiply(step.setFromAxisAngle(UP, -sideways * angle))
  if (away !== 0 && !lift.spawn && flatRightOf(camera)) {
    lift.turn.premultiply(step.setFromAxisAngle(nearestWorldAxis(right), -away * angle))
  }
}

export function uprightLift() {
  if (!lift || lift.spawn) return
  const only = lift.templates.length === 1 ? lift.templates[0] : null
  const reference = only ? turnOf(only.rotation) : new Quaternion()
  const base =
    only && isProp(only) && only.kind === "plunger" ? turnOf(STANDING_ON_ITS_CUP) : new Quaternion()
  const facing = lift.turn.clone().multiply(reference).multiply(base.clone().invert())
  const yaw = angles.setFromQuaternion(facing, YAW_ORDER).y
  const upright = new Quaternion().setFromAxisAngle(UP, yaw).multiply(base)
  lift.turn.copy(upright.multiply(reference.invert()))
}

export function resizeLift(across: number, upward: number, deeper: number, camera: Camera) {
  if (!lift || lift.spawn || lift.templates.length !== 1) return
  const only = lift.templates[0]
  if (isProp(only)) {
    if (!isResizable(only.kind) || upward === 0) return
    const scale = rounded(Math.max(only.scale + upward * SCALE_STEP, SMALLEST_SCALE))
    changeLifted(() => ({ ...only, scale }))
    return
  }
  const [acrossAxis, upAxis, depthAxis] = viewAxesOf(only.rotation, camera)
  const size: Vector3Tuple = [...only.size]
  const grow = (axis: number, steps: number) => {
    const side = only.shape === "cylinder" && axis === 2 ? 0 : axis
    size[side] = rounded(Math.max(size[side] + steps * snapping.size, SMALLEST_SIDE))
  }
  grow(acrossAxis, across)
  grow(upAxis, upward)
  grow(depthAxis, deeper)
  if (only.shape === "cylinder") size[2] = size[0]
  changeLifted(() => ({ ...only, size }))
}

export function raiseLift(steps: number) {
  if (lift) lift.raise = rounded(lift.raise + steps * snapping.move)
}

export function pushLift(steps: number) {
  if (lift) lift.reach = Math.max(SHORTEST_REACH, lift.reach + steps * PUSH_STEP)
}

export function changeLifted(change: (item: CourseItem) => CourseItem) {
  if (!lift) return
  lift.templates = lift.templates.map(change)
  lift.written = ""
  showLift(lift, liftStore.get()?.floating ?? false)
}

function beginItems(indexes: readonly number[], reach: number, before: Course) {
  const draft = currentDraft()
  if (!draft || indexes.length === 0) return
  const items = itemsOf(draft.course)
  begin(draft, {
    indexes,
    templates: indexes.map((index) => items[index]),
    spawn: null,
    reach,
    before,
  })
}

function begin(draft: CourseDraft, start: LiftStart) {
  const started: Lift = {
    ...start,
    slug: draft.slug,
    pivot: pivotOf(start),
    turn: new Quaternion(),
    raise: 0,
    added: start.before !== draft.course,
    written: "",
  }
  lift = started
  beginDrag()
  showLift(started, false)
}

function dropLift() {
  lift = null
  liftStore.set(null)
  flashSide(null, "")
}

function showLift(shown: Lift, floating: boolean) {
  const view = liftStore.get()
  if (view && view.templates === shown.templates && view.floating === floating) return
  liftStore.set({ templates: shown.templates, spawn: shown.spawn !== null, floating })
}

function withMarked(aimed: number) {
  const marked = selectedIndexes()
  return marked.includes(aimed) ? marked : [aimed]
}

function copyOf(item: CourseItem): CourseItem {
  return { ...item, groups: undefined }
}

function pivotOf({ templates, spawn }: LiftStart) {
  if (spawn) return new Vector3().fromArray(spawn.position)
  if (templates.length === 1) return new Vector3().fromArray(templates[0].position)
  return itemBounds(templates).getCenter(new Vector3())
}

function stillThere(shown: Lift, draft: CourseDraft) {
  const count = draft.course.pieces.length + draft.course.props.length
  return draft.slug === shown.slug && shown.indexes.every((index) => index < count)
}

function turnedItems({ templates, pivot, turn }: Lift, offset = UNMOVED) {
  return templates.map((template) =>
    changedItem(template, {
      center: pivot,
      offset,
      turn,
      factor: UNSCALED,
    }),
  )
}

function movingBox(shown: Lift): ItemBox {
  if (shown.spawn) return spawnBox({ position: shown.spawn.position, yaw: turnedYaw(shown) })
  const turned = turnedItems(shown)
  if (turned.length === 1) return boxOfItem(turned[0])
  const bounds = itemBounds(turned)
  return {
    center: bounds.getCenter(new Vector3()),
    half: bounds.getSize(new Vector3()).multiplyScalar(HALF),
    turn: new Quaternion(),
  }
}

function write(shown: Lift, offset: Vector3) {
  if (shown.spawn) {
    const feet = new Vector3().fromArray(shown.spawn.position).add(offset)
    const spawn: Spawn = { position: roundedTriple(feet.toArray()), yaw: turnedYaw(shown) }
    if (rememberWritten(shown, spawn)) dragCourse((course) => ({ ...course, spawn }))
    return
  }
  const moved = turnedItems(shown, offset)
  if (!rememberWritten(shown, moved)) return
  const replacing = new Map(shown.indexes.map((index, at) => [index, moved[at]]))
  dragCourse((course) => changeItems(course, (item, index) => replacing.get(index) ?? item))
}

function rememberWritten(shown: Lift, value: unknown) {
  const key = JSON.stringify(value)
  if (key === shown.written) return false
  shown.written = key
  return true
}

function turnedYaw({ spawn, turn }: Lift) {
  const turned = (spawn?.yaw ?? 0) + MathUtils.radToDeg(angles.setFromQuaternion(turn, YAW_ORDER).y)
  return rounded(MathUtils.euclideanModulo(turned + 180, 360) - 180)
}

function flatRightOf(camera: Camera) {
  right.set(1, 0, 0).applyQuaternion(camera.quaternion)
  right.y = 0
  if (right.lengthSq() < LOOKING_STRAIGHT_DOWN) return false
  right.normalize()
  return true
}

function nearestWorldAxis(direction: Vector3) {
  const alongX = Math.abs(direction.x) >= Math.abs(direction.z)
  return direction.set(alongX ? Math.sign(direction.x) : 0, 0, alongX ? 0 : Math.sign(direction.z))
}

function viewAxesOf(rotation: Vector3Tuple, camera: Camera) {
  const facing = lift ? lift.turn.clone().multiply(turnOf(rotation)) : turnOf(rotation)
  const axes = LOCAL_AXES.map((axis) => axis.clone().applyQuaternion(facing))
  const along = (direction: Vector3, among: number[]) =>
    among.reduce((best, axis) =>
      Math.abs(axes[axis].dot(direction)) > Math.abs(axes[best].dot(direction)) ? axis : best,
    )
  if (!flatRightOf(camera)) right.set(1, 0, 0)
  const acrossAxis = along(right, [0, 1, 2])
  const others = [0, 1, 2].filter((axis) => axis !== acrossAxis)
  const upAxis = along(UP, others)
  const depthAxis = others.find((axis) => axis !== upAxis) ?? 2
  return [acrossAxis, upAxis, depthAxis] as const
}
