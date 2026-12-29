import { valueStore } from "@/events/valueStore"
import { useTouchDevice } from "@/touch/touchDevice"
import { PIXEL_RATIO } from "./canvasSettings"

const FIRST_TOUCH_RATIO = 1.5

const STEP = 0.25

const LOWEST = 1

const sharpnessStore = valueStore(FIRST_TOUCH_RATIO)

const loweredStore = valueStore(0)

export const setSharpness = sharpnessStore.set

export function useCanvasResolution() {
  const touch = useTouchDevice()
  const sharpness = sharpnessStore.use()
  const lowered = loweredStore.use()
  if (!touch) return PIXEL_RATIO
  const wanted = Math.min(window.devicePixelRatio, sharpness)
  return Math.max(wanted - lowered, Math.min(wanted, LOWEST))
}

export function canLowerResolution() {
  return sharpnessStore.get() - loweredStore.get() > LOWEST
}

export function lowerResolution() {
  loweredStore.set(loweredStore.get() + STEP)
}

export function raiseResolution() {
  loweredStore.set(Math.max(loweredStore.get() - STEP, 0))
}

export function restoreResolution() {
  loweredStore.set(0)
}
