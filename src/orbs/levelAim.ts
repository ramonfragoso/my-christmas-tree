import {
  type Camera,
  Matrix3,
  type Object3D,
  Raycaster,
  Vector2,
  Vector3,
  type Intersection,
} from "three"
import { LEVEL_NODE } from "@/tree/treeModel"

export type LevelAim = ReturnType<typeof createLevelAim>

export type LevelHit = { point: Vector3; normal: Vector3 }

export const MISSED = "missed"

export const BLOCKED = "blocked"

export type AimResult = LevelHit | typeof MISSED | typeof BLOCKED

export function createLevelAim() {
  return {
    raycaster: new Raycaster(),
    pointer: new Vector2(),
    normalMatrix: new Matrix3(),
    hit: { point: new Vector3(), normal: new Vector3() },
    center: new Vector3(),
  }
}

export function aimAtLevel(
  aim: LevelAim,
  pointer: Vector2,
  camera: Camera,
  tree: Object3D,
  ignored: Object3D,
): AimResult {
  aim.raycaster.setFromCamera(pointer, camera)
  const first = aim.raycaster
    .intersectObject(tree, true)
    .find((intersection) => !isInside(intersection.object, ignored))
  if (!first) return MISSED
  if (!isLevel(first.object) || !first.face) return BLOCKED
  return levelHitOf(aim, first)
}

export function pointerOnCanvas(aim: LevelAim, event: MouseEvent, canvas: HTMLElement) {
  const bounds = canvas.getBoundingClientRect()
  aim.pointer.set(
    ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
    -((event.clientY - bounds.top) / bounds.height) * 2 + 1,
  )
  return aim.pointer
}

function levelHitOf(aim: LevelAim, intersection: Intersection) {
  aim.normalMatrix.getNormalMatrix(intersection.object.matrixWorld)
  aim.hit.point.copy(intersection.point)
  aim.hit.normal.copy(intersection.face!.normal).applyMatrix3(aim.normalMatrix).normalize()
  return aim.hit
}

function isLevel(object: Object3D) {
  return isInside(object, (ancestor) => ancestor.name.toLowerCase().includes(LEVEL_NODE))
}

function isInside(object: Object3D, ancestor: Object3D | ((candidate: Object3D) => boolean)) {
  const matches =
    typeof ancestor === "function" ? ancestor : (candidate: Object3D) => candidate === ancestor
  for (let current: Object3D | null = object; current; current = current.parent) {
    if (matches(current)) return true
  }
  return false
}
