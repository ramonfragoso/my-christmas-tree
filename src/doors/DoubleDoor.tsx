import { DoorPanel } from "./DoorPanel"
import { FULLY_OPEN, PANEL_PARTS } from "./doubleDoor"
import { useDoorTuning } from "./useDoorTuning"

export function DoubleDoor() {
  const { opening } = useDoorTuning()

  return PANEL_PARTS.map((name) => (
    <DoorPanel key={name} name={name} tunedShare={opening / FULLY_OPEN} />
  ))
}
