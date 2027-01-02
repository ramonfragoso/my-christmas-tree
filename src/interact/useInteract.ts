import { useFrame } from "@react-three/fiber"
import { Vector3 } from "three"
import { readGamepad } from "@/input/gamepad"
import { createButtonPress, followButton, isButtonHeld, takePress } from "@/input/inputButton"
import { followInputDevice } from "@/input/inputDevice"
import { panelHoldsInput } from "@/input/openPanel"
import { useHeldKeys } from "@/input/useHeldKeys"
import { isPlayerHeldStill } from "@/player/playerSpawn"
import { PLAYER_HEIGHT, playerSpot } from "@/player/playerSpot"
import { aimState } from "@/throwing/aimState"
import { INTERACT_PRIORITY } from "@/world/physicsSettings"
import { chooseInteractable } from "./interactables"
import { INTERACT_BUTTON } from "./interactInput"
import { interactPrompt } from "./interactPrompt"

const playerCenter = new Vector3()

const press = createButtonPress()

export function useInteract() {
  const heldKeys = useHeldKeys()

  useFrame(() => {
    const keys = heldKeys.current
    const gamepad = readGamepad()
    followInputDevice(keys, gamepad)
    followButton(press, isButtonHeld(INTERACT_BUTTON, keys, gamepad))
    const pressed = takePress(press)

    if (panelHoldsInput() || isPlayerHeldStill()) {
      interactPrompt.set(null)
      return
    }
    playerCenter.copy(playerSpot.feet).y += PLAYER_HEIGHT / 2
    const chosen = chooseInteractable(playerCenter)
    if (!chosen || (aimState.aiming && !chosen.carrying())) {
      interactPrompt.set(null)
      return
    }
    if (pressed && !aimState.aiming) chosen.interact()
    interactPrompt.set(chosen.prompt())
  }, INTERACT_PRIORITY)
}
