import { useThree } from "@react-three/fiber"
import { useEffect } from "react"
import { addTouchLook, releaseTouchPad } from "@/input/touchPad"
import { onStageTurn, pointOnStage, type StagePoint } from "./stage"
import { holdStick, letGoOfStick, moveStick, stickTakes } from "./touchStick"

type Finger = { steers: boolean; at: StagePoint }

const MOUSE = "mouse"

export function useTouchSurface() {
  const canvas = useThree((state) => state.gl.domElement)

  useEffect(() => {
    const fingers = new Map<number, Finger>()

    function handleDown(event: PointerEvent) {
      if (event.pointerType === MOUSE) return
      const at = pointOnStage(event)
      const steers = stickTakes(at)
      fingers.set(event.pointerId, { steers, at })
      canvas.setPointerCapture(event.pointerId)
      if (steers) holdStick(at)
    }

    function handleMove(event: PointerEvent) {
      const finger = fingers.get(event.pointerId)
      if (!finger) return
      const at = pointOnStage(event)
      if (finger.steers) moveStick(at)
      else addTouchLook(at.x - finger.at.x, at.y - finger.at.y)
      finger.at = at
    }

    function handleUp(event: PointerEvent) {
      const finger = fingers.get(event.pointerId)
      fingers.delete(event.pointerId)
      if (finger?.steers) letGoOfStick()
    }

    function letGoOfEverything() {
      fingers.clear()
      letGoOfStick()
      releaseTouchPad()
    }

    const stopWatchingTurns = onStageTurn(letGoOfEverything)
    canvas.addEventListener("pointerdown", handleDown)
    canvas.addEventListener("pointermove", handleMove)
    canvas.addEventListener("pointerup", handleUp)
    canvas.addEventListener("pointercancel", handleUp)
    window.addEventListener("blur", letGoOfEverything)
    document.addEventListener("visibilitychange", letGoOfEverything)

    return () => {
      stopWatchingTurns()
      canvas.removeEventListener("pointerdown", handleDown)
      canvas.removeEventListener("pointermove", handleMove)
      canvas.removeEventListener("pointerup", handleUp)
      canvas.removeEventListener("pointercancel", handleUp)
      window.removeEventListener("blur", letGoOfEverything)
      document.removeEventListener("visibilitychange", letGoOfEverything)
      letGoOfEverything()
    }
  }, [canvas])
}
