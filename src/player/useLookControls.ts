import { useThree } from "@react-three/fiber"
import { useCallback, useEffect } from "react"
import { MathUtils, type Vector2 } from "three"
import type { GamepadState } from "@/input/gamepad"
import { readAxis, type InputAxis } from "@/input/inputAxis"
import type { HeldKeys } from "@/input/useHeldKeys"
import { takeTouchLook } from "@/input/touchPad"
import { usePointerLockMovement } from "@/input/usePointerLockMovement"
import { settings } from "@/options/settings"
import { useChosenOrb } from "@/orbs/orbPlacing"
import { aimState } from "@/throwing/aimState"
import { useAimTuning } from "@/throwing/useAimTuning"
import { useTouchTuning } from "@/touch/useTouchTuning"
import { canLockPointer, releasePointer } from "./pointerLock"
import { usePlayerTuning } from "./usePlayerTuning"

const LOOK_SIDEWAYS: InputAxis = {
  negativeKeys: [],
  positiveKeys: [],
  gamepad: (gamepad) => gamepad.rightStick.x,
}

const LOOK_UPWARD: InputAxis = {
  negativeKeys: [],
  positiveKeys: [],
  gamepad: (gamepad) => gamepad.rightStick.y,
}

export function useLookControls() {
  const canvas = useThree((state) => state.gl.domElement)
  const takePointerMovement = usePointerLockMovement(canvas, canLockPointer)
  const { stickLookSpeed, mouseSensitivity } = usePlayerTuning()
  const aim = useAimTuning()
  const touch = useTouchTuning()
  const placingOrb = useChosenOrb() !== null

  useEffect(() => {
    if (placingOrb) releasePointer()
  }, [placingOrb])

  return useCallback(
    (look: Vector2, delta: number, keys: HeldKeys, gamepad: GamepadState) => {
      const pointer = takePointerMovement()
      const blend = aimState.blend
      const sensitivity = MathUtils.lerp(mouseSensitivity, aim.aimMouseSensitivity, blend)
      const stickLook = MathUtils.lerp(stickLookSpeed, aim.aimStickLookSpeed, blend) * delta
      const sideways = readAxis(LOOK_SIDEWAYS, keys, gamepad) * stickLook + pointer.x * sensitivity
      const upward = readAxis(LOOK_UPWARD, keys, gamepad) * stickLook - pointer.y * sensitivity
      const drag = takeTouchLook()
      const touchLook = MathUtils.lerp(touch.lookSensitivity, touch.aimLookSensitivity, blend)
      const { lookSpeed, invertLook } = settings()
      const flip = invertLook ? -1 : 1
      return look.set(
        (sideways + drag.x * touchLook) * lookSpeed,
        (upward - drag.y * touchLook * touch.upwardShare) * lookSpeed * flip,
      )
    },
    [takePointerMovement, stickLookSpeed, mouseSensitivity, aim, touch],
  )
}
