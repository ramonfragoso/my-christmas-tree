import { MathUtils, Vector3 } from "three"

export const FRAME_PADDING = 1.4

export const EASE_PER_FRAME = 0.03

const FEWEST_ZOOM = 0.3

const MOST_ZOOM = 3

const FIRST_VIEW_ANGLE = Math.PI / 4

const FIRST_VIEW_RISE = 0.3

export type Framing = { distance: number; center: Vector3 }

export function framingFor(treeHeight: number, fovDegrees: number): Framing | null {
  if (treeHeight <= 0) return null
  const halfFov = MathUtils.degToRad(fovDegrees) / 2
  return {
    distance: (treeHeight * FRAME_PADDING) / (2 * Math.tan(halfFov)),
    center: new Vector3(0, treeHeight / 2, 0),
  }
}

export function clampZoom(zoom: number) {
  return MathUtils.clamp(zoom, FEWEST_ZOOM, MOST_ZOOM)
}

export function firstViewPosition(target: Vector3, { distance, center }: Framing) {
  return target.set(
    distance * Math.cos(FIRST_VIEW_ANGLE),
    center.y + distance * Math.sin(FIRST_VIEW_ANGLE) * FIRST_VIEW_RISE,
    distance * Math.cos(FIRST_VIEW_ANGLE),
  )
}
