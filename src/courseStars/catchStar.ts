import { playerSpot, PLAYER_HEIGHT } from "@/player/playerSpot"
import type { Vector3 } from "three"

const BODY_FROM = 0.2

const BODY_TO = PLAYER_HEIGHT - 0.2

const BODY_RADIUS = 0.2

const SOLID_SHARE = 0.4

export function touchesStar(center: Vector3, width: number, reach: number) {
  const { feet } = playerSpot
  const nearest = Math.min(Math.max(center.y, feet.y + BODY_FROM), feet.y + BODY_TO)
  const gap = Math.hypot(center.x - feet.x, center.y - nearest, center.z - feet.z)
  return gap <= width * SOLID_SHARE + BODY_RADIUS + reach
}
