import { MathUtils, type Vector2 } from "three"

export type OrbitView = { yaw: number; elevation: number }

const STEEPEST_ELEVATION = MathUtils.degToRad(89.5)

export function createOrbitView(yaw: number, elevation: number): OrbitView {
  return { yaw, elevation }
}

export function turnOrbit(view: OrbitView, look: Vector2) {
  view.yaw -= look.x
  view.elevation = MathUtils.clamp(view.elevation - look.y, -STEEPEST_ELEVATION, STEEPEST_ELEVATION)
}
