import { useEffect } from "react"
import { valueStore } from "@/events/valueStore"
import { isTouchDevice } from "@/touch/touchDevice"
import { gamepadTouched, readGamepad } from "./gamepad"
import { setInputDevice } from "./inputDevice"

const MOUSE = "mouse"

const pointingStore = valueStore(true)

export const usePointing = pointingStore.use

export const isPointing = pointingStore.get

export function useFollowedInput() {
  useEffect(() => {
    let frame = 0
    if (isTouchDevice()) setInputDevice("touch")

    function followPointer(event: PointerEvent) {
      if (event.pointerType === MOUSE) setInputDevice("keyboard")
      else if (isTouchDevice()) setInputDevice("touch")
      pointingStore.set(true)
    }

    function followKeys() {
      setInputDevice("keyboard")
      pointingStore.set(false)
    }

    function followGamepad() {
      frame = requestAnimationFrame(followGamepad)
      const gamepad = readGamepad()
      if (!gamepad.family || gamepad.family === "touch" || !gamepadTouched(gamepad)) return
      setInputDevice(gamepad.family)
      pointingStore.set(false)
    }

    window.addEventListener("pointermove", followPointer)
    window.addEventListener("pointerdown", followPointer)
    window.addEventListener("keydown", followKeys)
    frame = requestAnimationFrame(followGamepad)
    return () => {
      window.removeEventListener("pointermove", followPointer)
      window.removeEventListener("pointerdown", followPointer)
      window.removeEventListener("keydown", followKeys)
      cancelAnimationFrame(frame)
    }
  }, [])
}
