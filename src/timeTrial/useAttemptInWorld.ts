import { useFrame } from "@react-three/fiber"
import { useEffect, useRef } from "react"
import { trailRecorder } from "@/ghosts/trailRecorder"
import { readGamepad } from "@/input/gamepad"
import { isButtonHeld } from "@/input/inputButton"
import { readAxis } from "@/input/inputAxis"
import { panelHoldsInput } from "@/input/openPanel"
import { useHeldKeys } from "@/input/useHeldKeys"
import { INTERACT_BUTTON } from "@/interact/interactInput"
import { JUMP_BUTTON } from "@/jump/jumpInput"
import { holdPlayerStill } from "@/player/playerSpawn"
import { playerSpot } from "@/player/playerSpot"
import { STRAFE, WALK } from "@/player/walkInput"
import { isAimPressed, isThrowPressed } from "@/throwing/aimInput"
import { FIRST_ACTION_PRIORITY, RECORD_TRAIL_PRIORITY } from "@/world/physicsSettings"
import { attempt, attemptFinished, attemptStarted, elapsedMs, startClock } from "./attempt"
import { countDevice, forgetDevices } from "./attemptDevice"

export function useAttemptInWorld() {
  const heldKeys = useHeldKeys()
  const holding = useRef(false)

  useEffect(() => {
    const stops = [
      attemptStarted.listen(() => {
        trailRecorder.clear()
        forgetDevices()
        record()
      }),
      attemptFinished.listen(record),
    ]
    return () => {
      stops.forEach((stop) => stop())
      if (holding.current) holdPlayerStill(false)
    }
  }, [])

  useFrame(() => {
    const { phase } = attempt()
    const opening = phase === "connecting" || phase === "countdown"
    if (opening) holdPlayerStill(playerSpot.grounded)
    else if (holding.current) holdPlayerStill(false)
    holding.current = opening
    if (phase === "ready" && acts()) startClock()
  }, FIRST_ACTION_PRIORITY)

  useFrame((_, delta) => {
    if (attempt().phase !== "running") return
    record()
    countDevice(delta)
  }, RECORD_TRAIL_PRIORITY)

  function acts() {
    if (panelHoldsInput()) return false
    const keys = heldKeys.current
    const gamepad = readGamepad()
    return (
      readAxis(STRAFE, keys, gamepad) !== 0 ||
      readAxis(WALK, keys, gamepad) !== 0 ||
      isButtonHeld(JUMP_BUTTON, keys, gamepad) ||
      isButtonHeld(INTERACT_BUTTON, keys, gamepad) ||
      isAimPressed(keys, gamepad) ||
      isThrowPressed(keys, gamepad)
    )
  }
}

const recorded = {
  feet: playerSpot.shownFeet,
  yaw: 0,
  grounded: true,
  hanging: false,
}

function record() {
  recorded.yaw = playerSpot.facing
  recorded.grounded = playerSpot.grounded
  recorded.hanging = playerSpot.hanging
  trailRecorder.follow(recorded, elapsedMs())
}
