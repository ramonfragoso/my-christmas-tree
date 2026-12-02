import { MathUtils, type Vector2 } from "three"

export type OrbitView = { yaw: number; elevation: number }

const LOWEST_ELEVATION = -0.35

const HIGHEST_ELEVATION = 1.3

export function createOrbitView(yaw: number, elevation: number): OrbitView {
  return { yaw, elevation }
}

export function turnOrbit(view: OrbitView, look: Vector2) {
  view.yaw -= look.x
  view.elevation = MathUtils.clamp(view.elevation - look.y, LOWEST_ELEVATION, HIGHEST_ELEVATION)
}
