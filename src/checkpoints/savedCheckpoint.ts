import type { Vector3Tuple } from "three"
import { eventChannel } from "@/events/eventChannel"
import { valueStore } from "@/events/valueStore"
import { playerSpawn, setPlayerSpawn } from "@/player/playerSpawn"

export type Respawn = { feet: Vector3Tuple; yaw: number }

export type SavedCheckpoint = {
  index: number
  respawn: Respawn
  courseSpawn: Respawn
  restored?: true
}

export const savedCheckpoint = valueStore<SavedCheckpoint | null>(null)

export const checkpointLost = eventChannel<void>()

export function moveSpawn({ feet, yaw }: Respawn) {
  setPlayerSpawn(feet, yaw, playerSpawn.fallLimit)
}

export function currentSpawn(): Respawn {
  return { feet: playerSpawn.feet.toArray(), yaw: (playerSpawn.yaw * 180) / Math.PI }
}
