import { useTouchDevice } from "./touchDevice"
import { useSteadyFrames } from "./useSteadyFrames"
import { useTouchPad } from "./useTouchPad"
import { useTouchSurface } from "./useTouchSurface"

export function TouchPad() {
  return useTouchDevice() ? <ActiveTouchPad /> : null
}

function ActiveTouchPad() {
  useTouchSurface()
  useTouchPad()
  useSteadyFrames()
  return null
}
