import type { Vector3Tuple } from "three"
import type { Respawn } from "./savedCheckpoint"

export type KeptCheckpoint = {
  course: string
  at: Vector3Tuple
  respawn: Respawn
}

const KEPT_AS = "checkpoint"

export function keepCheckpoint(kept: KeptCheckpoint) {
  try {
    localStorage.setItem(KEPT_AS, JSON.stringify(kept))
  } catch {
    return
  }
}

export function forgetCheckpoint() {
  try {
    localStorage.removeItem(KEPT_AS)
  } catch {
    return
  }
}

export function keptCheckpoint(): KeptCheckpoint | null {
  try {
    const kept = JSON.parse(localStorage.getItem(KEPT_AS) ?? "null") as KeptCheckpoint | null
    const whole = isTriple(kept?.at) && isTriple(kept?.respawn?.feet)
    return whole && Number.isFinite(kept!.respawn.yaw) ? kept : null
  } catch {
    return null
  }
}

function isTriple(value: unknown) {
  return Array.isArray(value) && value.length === 3 && value.every(Number.isFinite)
}
