import { isPanelOpen } from "@/input/openPanel"
import { chosenOrbKind } from "@/orbs/orbPlacing"
import { isTouchDevice } from "@/touch/touchDevice"
import { isPlayerFrozen } from "./playerSpawn"

export function canLockPointer() {
  return !isTouchDevice() && chosenOrbKind() === null && !isPlayerFrozen() && !isPanelOpen()
}

export function releasePointer() {
  if (document.pointerLockElement) document.exitPointerLock()
}
