import type { Vector3 } from "three"
import type { OrbitView } from "@/player/orbitView"

export const LOWEST_CAMERA_HEIGHT = 0.2

export type Framing = { distance: number; shoulder: number }

export function followPosition(
  target: Vector3,
  lookAt: Vector3,
  view: OrbitView,
  { distance, shoulder }: Framing,
) {
  const across = Math.cos(view.elevation) * distance
  return target.set(
    lookAt.x + Math.sin(view.yaw) * across + Math.cos(view.yaw) * shoulder,
    Math.max(lookAt.y + Math.sin(view.elevation) * distance, LOWEST_CAMERA_HEIGHT),
    lookAt.z + Math.cos(view.yaw) * across - Math.sin(view.yaw) * shoulder,
  )
}
