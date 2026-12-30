import { Vector3 } from "three"
import { isCalm } from "@/options/settings"

const shaking = { strength: 0, seconds: 0, left: 0 }

const jolt = new Vector3()

export function shakeCamera(strength: number, seconds: number) {
  if (isCalm()) return
  if (strength <= shaking.strength * (shaking.left / Math.max(shaking.seconds, 1e-6))) return
  shaking.strength = strength
  shaking.seconds = seconds
  shaking.left = seconds
}

export function addCameraShake(position: Vector3, delta: number) {
  if (shaking.left <= 0) return
  shaking.left = Math.max(shaking.left - delta, 0)
  const fade = shaking.left / shaking.seconds
  jolt.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5)
  position.addScaledVector(jolt, 2 * shaking.strength * fade * fade)
}
