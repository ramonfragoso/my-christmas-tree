import { useCallback, useMemo } from "react"
import { Vector2 } from "three"
import { readGamepad } from "@/input/gamepad"
import { createButtonPress, followButton, isButtonHeld } from "@/input/inputButton"
import { readAxis, type InputAxis } from "@/input/inputAxis"
import { panelHoldsInput } from "@/input/openPanel"
import { useHeldKeys } from "@/input/useHeldKeys"
import { JUMP_BUTTON } from "@/jump/jumpInput"
import { useLookControls } from "./useLookControls"

const MAX_WALK_TILT = 1

const STRAFE: InputAxis = {
  negativeKeys: ["KeyA", "ArrowLeft"],
  positiveKeys: ["KeyD", "ArrowRight"],
  gamepad: (gamepad) => gamepad.leftStick.x,
}

const WALK: InputAxis = {
  negativeKeys: ["KeyS", "ArrowDown"],
  positiveKeys: ["KeyW", "ArrowUp"],
  gamepad: (gamepad) => gamepad.leftStick.y,
}

export function usePlayerControls() {
  const heldKeys = useHeldKeys()
  const readLook = useLookControls()
  const controls = useMemo(
    () => ({ walk: new Vector2(), look: new Vector2(), jump: createButtonPress() }),
    [],
  )

  return useCallback(
    (delta: number) => {
      const gamepad = readGamepad()
      const keys = heldKeys.current
      controls.walk
        .set(readAxis(STRAFE, keys, gamepad), readAxis(WALK, keys, gamepad))
        .clampLength(0, MAX_WALK_TILT)
      readLook(controls.look, delta, keys, gamepad)
      followButton(controls.jump, isButtonHeld(JUMP_BUTTON, keys, gamepad))
      if (panelHoldsInput()) {
        controls.walk.set(0, 0)
        controls.look.set(0, 0)
        controls.jump.pressed = false
      }
      return controls
    },
    [heldKeys, readLook, controls],
  )
}

export type PlayerControls = ReturnType<ReturnType<typeof usePlayerControls>>
