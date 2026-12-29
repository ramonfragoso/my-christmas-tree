import { type Camera, Vector3 } from "three"
import { valueStore } from "@/events/valueStore"
import type { CourseItem } from "./courseItems"
import { itemEdgePoints } from "./itemBoxes"

export type ScreenPoint = { x: number; y: number }

export type ScreenRectangle = {
  left: number
  top: number
  right: number
  bottom: number
}

export type Marquee = { area: ScreenRectangle; caught: readonly number[] }

const JUST_AHEAD = 0.06

const marqueeStore = valueStore<Marquee | null>(null)

export const useMarquee = marqueeStore.use

export const currentMarquee = marqueeStore.get

export const showMarquee = marqueeStore.set

const projected = new Vector3()

export function rectangleBetween(from: ScreenPoint, to: ScreenPoint): ScreenRectangle {
  return {
    left: Math.min(from.x, to.x),
    top: Math.min(from.y, to.y),
    right: Math.max(from.x, to.x),
    bottom: Math.max(from.y, to.y),
  }
}

export function itemsTouching(
  area: ScreenRectangle,
  items: readonly CourseItem[],
  camera: Camera,
  canvas: DOMRect,
) {
  camera.updateMatrixWorld()
  return items.flatMap((item, index) =>
    overlaps(area, hullOf(onScreen(item, camera, canvas))) ? [index] : [],
  )
}

function onScreen(item: CourseItem, camera: Camera, canvas: DOMRect): ScreenPoint[] {
  const points = itemEdgePoints(item).map((point) => point.applyMatrix4(camera.matrixWorldInverse))
  return aheadOfCamera(points).map((point) => {
    projected.copy(point).applyMatrix4(camera.projectionMatrix)
    return {
      x: canvas.left + ((projected.x + 1) / 2) * canvas.width,
      y: canvas.top + ((1 - projected.y) / 2) * canvas.height,
    }
  })
}

function aheadOfCamera(points: Vector3[]) {
  const ahead = points.filter(({ z }) => z <= -JUST_AHEAD)
  if (ahead.length === points.length) return points
  const behind = points.filter(({ z }) => z > -JUST_AHEAD)
  const crossings = ahead.flatMap((near) =>
    behind.map((far) => near.clone().lerp(far, (-JUST_AHEAD - near.z) / (far.z - near.z))),
  )
  return [...ahead, ...crossings]
}

function hullOf(points: ScreenPoint[]) {
  if (points.length < 3) return points
  const sorted = [...points].sort((one, other) => one.x - other.x || one.y - other.y)
  return [...chainOf(sorted), ...chainOf(sorted.reverse())]
}

function chainOf(sorted: readonly ScreenPoint[]) {
  const chain: ScreenPoint[] = []
  for (const point of sorted) {
    while (
      chain.length > 1 &&
      turnOf(chain[chain.length - 2], chain[chain.length - 1], point) <= 0
    ) {
      chain.pop()
    }
    chain.push(point)
  }
  return chain.slice(0, -1)
}

function turnOf(from: ScreenPoint, over: ScreenPoint, to: ScreenPoint) {
  return (over.x - from.x) * (to.y - from.y) - (over.y - from.y) * (to.x - from.x)
}

function overlaps(area: ScreenRectangle, hull: readonly ScreenPoint[]) {
  if (hull.length === 0) return false
  const xs = hull.map(({ x }) => x)
  const ys = hull.map(({ y }) => y)
  if (Math.max(...xs) < area.left || Math.min(...xs) > area.right) return false
  if (Math.max(...ys) < area.top || Math.min(...ys) > area.bottom) return false
  const corners = [
    { x: area.left, y: area.top },
    { x: area.right, y: area.top },
    { x: area.right, y: area.bottom },
    { x: area.left, y: area.bottom },
  ]
  return hull.every((from, index) => {
    const to = hull[(index + 1) % hull.length]
    return corners.some((corner) => turnOf(from, to, corner) >= 0)
  })
}
