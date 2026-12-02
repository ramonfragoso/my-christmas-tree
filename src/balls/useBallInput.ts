import { useFrame } from "@react-three/fiber"
import { useRef } from "react"
import { gamepadTouched, readGamepad } from "@/input/gamepad"
import { useHeldKeys } from "@/input/useHeldKeys"
import { CARRY_PRIORITY } from "@/world/physicsSettings"
import type { GrabDevice } from "./grabInput"

export function useBallInput() {
  const heldKeys = useHeldKeys()
  const device = useRef<GrabDevice>("keyboard")

  useFrame(() => {
    const gamepad = readGamepad()
    if (gamepad.family && gamepadTouched(gamepad)) device.current = gamepad.family
    else if (heldKeys.current.size > 0) device.current = "keyboard"
  }, CARRY_PRIORITY)

  return { heldKeys, device }
}

export type BallInput = ReturnType<typeof useBallInput>
