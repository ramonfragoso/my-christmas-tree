import { Vector3 } from "three"
import type { Course } from "@/courses/course"
import type { AimHit } from "./editorAim"
import { itemsOf } from "./courseItems"
import { snapping } from "./editorMode"
import { boxOfItem, type ItemBox } from "./itemBoxes"
import { type MetSide, type MovableAxes, snapNearby } from "./proximitySnap"
import type { AimRay } from "./rayHits"
import type { MoveSnap } from "./useEditorGizmo"

export type Placement = { center: Vector3; movable: MovableAxes }

export type SnappedPlacement = { center: Vector3; met: MetSide | null; metKey: string }

const SLIDING_SHARE = 0.2

const EVERY_AXIS: MovableAxes = [true, true, true]

const WORLD_AXES = [new Vector3(1, 0, 0), new Vector3(0, 1, 0), new Vector3(0, 0, 1)]

const direction = new Vector3()

export function restingPlace(
  box: ItemBox,
  hit: AimHit | null,
  ray: AimRay,
  reach: number,
): Placement {
  if (!hit) {
    return { center: ray.origin.clone().addScaledVector(ray.direction, reach), movable: EVERY_AXIS }
  }
  const { normal, point } = hit
  return {
    center: point.clone().addScaledVector(normal, extentAlong(box, normal)),
    movable: [
      Math.abs(normal.x) < SLIDING_SHARE,
      Math.abs(normal.y) < SLIDING_SHARE,
      Math.abs(normal.z) < SLIDING_SHARE,
    ],
  }
}

export function snapPlace(
  box: ItemBox,
  { center, movable }: Placement,
  neighbours: readonly ItemBox[],
  { grid, nearby }: MoveSnap,
): SnappedPlacement {
  const moving = { ...box, center }
  const nearbySnap = nearby ? snapNearby(moving, neighbours, movable, snapping.nearby) : null
  const snapped = center.clone()
  for (let axis = 0; axis < 3; axis++) {
    if (!movable[axis]) continue
    const value = snapped.getComponent(axis)
    if (nearbySnap?.snapped[axis]) {
      snapped.setComponent(axis, value + nearbySnap.shift.getComponent(axis))
    } else if (grid) {
      snapped.setComponent(axis, Math.round(value / snapping.move) * snapping.move)
    }
  }
  return { center: snapped, met: nearbySnap?.met ?? null, metKey: nearbySnap?.metKey ?? "" }
}

export function neighbourBoxesOf(course: Course, lifted: readonly number[]) {
  const skipped = new Set(lifted)
  return itemsOf(course).flatMap((item, index) => (skipped.has(index) ? [] : [boxOfItem(item)]))
}

function extentAlong({ half, turn }: ItemBox, normal: Vector3) {
  return WORLD_AXES.reduce(
    (extent, axis, index) =>
      extent +
      half.getComponent(index) * Math.abs(direction.copy(axis).applyQuaternion(turn).dot(normal)),
    0,
  )
}
