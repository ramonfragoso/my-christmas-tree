import { MathUtils, type Vector3 } from "three"
import { PLAYER_HEIGHT } from "@/player/playerSpot"
import type { NearFadeTuning } from "./useNearFadeTuning"

export function playerShownFrom(camera: Vector3, feet: Vector3, tuning: NearFadeTuning) {
  const nearestHeight = MathUtils.clamp(camera.y, feet.y, feet.y + PLAYER_HEIGHT)
  const distance = Math.hypot(camera.x - feet.x, camera.y - nearestHeight, camera.z - feet.z)
  if (distance >= tuning.playerFadeStart) return 1
  return MathUtils.smoothstep(distance, tuning.playerFadeEnd, tuning.playerFadeStart)
}
