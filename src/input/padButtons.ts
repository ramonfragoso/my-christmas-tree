import type { GamepadButton, GamepadState, Stick } from "@/input/gamepad"

export type PadControl = GamepadButton | "leftTrigger" | "rightTrigger"

export type PadReader = ReturnType<typeof createPadReader>

export type Repeater = ReturnType<typeof createRepeater>

export type StepDirection = -1 | 0 | 1

const TRIGGER_HELD = 0.35

const STEP_TILT = 0.55

const REPEAT_DELAY = 0.35

const REPEAT_EVERY = 0.12

const PAD_CONTROLS: PadControl[] = [
  "south",
  "east",
  "west",
  "north",
  "leftBumper",
  "rightBumper",
  "select",
  "start",
  "leftStickPress",
  "rightStickPress",
  "dpadUp",
  "dpadDown",
  "dpadLeft",
  "dpadRight",
  "leftTrigger",
  "rightTrigger",
]

export function createPadReader() {
  const heldFor = new Map<PadControl, number>()
  const pressedNow = new Set<PadControl>()
  const releasedNow = new Set<PadControl>()
  const used = new Set<PadControl>()

  return {
    update(gamepad: GamepadState, delta: number) {
      pressedNow.clear()
      releasedNow.clear()
      for (const control of PAD_CONTROLS) {
        const down = isDown(gamepad, control)
        const before = heldFor.get(control)
        if (down && before === undefined) {
          heldFor.set(control, 0)
          pressedNow.add(control)
        } else if (down && before !== undefined) {
          heldFor.set(control, before + delta)
        } else if (before !== undefined) {
          heldFor.delete(control)
          if (!used.delete(control)) releasedNow.add(control)
        }
      }
    },
    pressed: (control: PadControl) => pressedNow.has(control),
    held: (control: PadControl) => heldFor.has(control),
    heldFor: (control: PadControl) => heldFor.get(control) ?? 0,
    tapped: (control: PadControl) => releasedNow.has(control),
    use(control: PadControl) {
      if (heldFor.has(control)) used.add(control)
    },
    isUsed: (control: PadControl) => used.has(control),
  }
}

export function createRepeater() {
  let last: StepDirection = 0
  let wait = 0
  return {
    step(direction: StepDirection, delta: number): StepDirection {
      if (direction === 0 || direction !== last) {
        last = direction
        wait = REPEAT_DELAY
        return direction
      }
      wait -= delta
      if (wait > 0) return 0
      wait += REPEAT_EVERY
      return direction
    },
  }
}

export function tiltDirection(value: number): StepDirection {
  if (value > STEP_TILT) return 1
  if (value < -STEP_TILT) return -1
  return 0
}

export function dominantTilt({ x, y }: Stick) {
  const sideways = Math.abs(x) >= Math.abs(y)
  return { x: sideways ? tiltDirection(x) : 0, y: sideways ? 0 : tiltDirection(y) }
}

export function buttonDirection(reader: PadReader, negative: PadControl, positive: PadControl) {
  return ((reader.held(positive) ? 1 : 0) - (reader.held(negative) ? 1 : 0)) as StepDirection
}

function isDown(gamepad: GamepadState, control: PadControl) {
  if (control === "leftTrigger") return gamepad.leftTrigger > TRIGGER_HELD
  if (control === "rightTrigger") return gamepad.rightTrigger > TRIGGER_HELD
  return gamepad.pressed(control)
}
