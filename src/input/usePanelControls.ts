import { useEffect, useRef } from "react"
import { readGamepad } from "./gamepad"
import {
  buttonDirection,
  createPadReader,
  createRepeater,
  dominantTilt,
  type StepDirection,
} from "./padButtons"
import { isTyping } from "./typing"

export type PanelControls = {
  move: (across: StepDirection, upward: StepDirection) => void
  confirm: () => void
  cancel: () => void
  turnPage?: (step: StepDirection) => void
}

const MILLISECONDS = 1000

const MOVE_KEYS: Record<string, [StepDirection, StepDirection]> = {
  KeyA: [-1, 0],
  ArrowLeft: [-1, 0],
  KeyD: [1, 0],
  ArrowRight: [1, 0],
  KeyW: [0, 1],
  ArrowUp: [0, 1],
  KeyS: [0, -1],
  ArrowDown: [0, -1],
}

const CONFIRM_KEYS = new Set(["Enter", "NumpadEnter", "KeyE", "Space"])

const CANCEL_KEY = "Escape"

const KEYS_WHILE_TYPING = new Set(["ArrowUp", "ArrowDown", CANCEL_KEY])

const PAGE_KEYS: Record<string, StepDirection> = { PageUp: -1, PageDown: 1 }

export function usePanelControls(controls: PanelControls) {
  const latest = useRef(controls)

  useEffect(() => {
    latest.current = controls
  }, [controls])

  useEffect(() => {
    const reader = createPadReader()
    const across = createRepeater()
    const upward = createRepeater()
    let before = performance.now()
    let frame = 0
    reader.update(readGamepad(), 0)

    function handleKey(event: KeyboardEvent) {
      if (isTyping(event) && !KEYS_WHILE_TYPING.has(event.code)) return
      const direction = MOVE_KEYS[event.code]
      if (direction) latest.current.move(...direction)
      else if (event.repeat) return
      else if (CONFIRM_KEYS.has(event.code)) latest.current.confirm()
      else if (event.code === CANCEL_KEY) latest.current.cancel()
      else if (PAGE_KEYS[event.code]) latest.current.turnPage?.(PAGE_KEYS[event.code])
      else return
      event.preventDefault()
    }

    function poll(now: number) {
      frame = requestAnimationFrame(poll)
      const seconds = (now - before) / MILLISECONDS
      before = now
      const gamepad = readGamepad()
      reader.update(gamepad, seconds)
      const tilt = dominantTilt(gamepad.leftStick)
      const stepAcross = across.step(
        buttonDirection(reader, "dpadLeft", "dpadRight") || tilt.x,
        seconds,
      )
      const stepUpward = upward.step(
        buttonDirection(reader, "dpadDown", "dpadUp") || tilt.y,
        seconds,
      )
      if (stepAcross !== 0 || stepUpward !== 0) latest.current.move(stepAcross, stepUpward)
      if (reader.pressed("south")) latest.current.confirm()
      else if (reader.pressed("east")) latest.current.cancel()
      else if (reader.pressed("leftBumper")) latest.current.turnPage?.(-1)
      else if (reader.pressed("rightBumper")) latest.current.turnPage?.(1)
    }

    window.addEventListener("keydown", handleKey)
    frame = requestAnimationFrame(poll)
    return () => {
      window.removeEventListener("keydown", handleKey)
      cancelAnimationFrame(frame)
    }
  }, [])
}
