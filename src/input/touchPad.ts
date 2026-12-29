import type { GamepadState, Stick } from "./gamepad"
import { isPanelOpen } from "./openPanel"

export type TouchButton = "jump" | "interact" | "throw"

type Press = { down: boolean; shown: boolean; edges: boolean[] }

const HELD = 1

const RELEASED = 0

const presses: Record<TouchButton, Press> = {
  jump: createPress(),
  interact: createPress(),
  throw: createPress(),
}

const aim = { on: false, lingersFor: 0, lingerTime: 0 }

const stick: Stick = { x: 0, y: 0 }

const look: Stick = { x: 0, y: 0 }

const takenLook: Stick = { x: 0, y: 0 }

const state: GamepadState = {
  family: "touch",
  leftStick: stick,
  rightStick: { x: 0, y: 0 },
  leftTrigger: RELEASED,
  rightTrigger: RELEASED,
  pressed: (button) =>
    (button === "south" && presses.jump.shown) || (button === "west" && presses.interact.shown),
}

export function readTouchPad() {
  if (isPanelOpen()) return null
  const inUse =
    stick.x !== 0 ||
    stick.y !== 0 ||
    state.leftTrigger !== RELEASED ||
    presses.jump.shown ||
    presses.interact.shown
  return inUse ? state : null
}

export function advanceTouchPad(delta: number) {
  const wasThrowing = presses.throw.shown
  for (const press of Object.values(presses)) showNextEdge(press)
  const throwing = presses.throw.shown
  if (wasThrowing && !throwing) {
    aim.on = false
    aim.lingersFor = aim.lingerTime
  } else aim.lingersFor = Math.max(aim.lingersFor - delta, 0)
  state.leftTrigger = aim.on || throwing || aim.lingersFor > 0 ? HELD : RELEASED
  state.rightTrigger = throwing ? HELD : RELEASED
}

export function pressTouchButton(button: TouchButton) {
  const press = presses[button]
  if (press.down) return
  press.down = true
  press.edges.push(true)
}

export function releaseTouchButton(button: TouchButton) {
  const press = presses[button]
  if (!press.down) return
  press.down = false
  press.edges.push(false)
}

export function setAimLinger(seconds: number) {
  aim.lingerTime = seconds
}

export function toggleTouchAim() {
  aim.on = !aim.on
}

export function stopTouchAim() {
  aim.on = false
}

export function cancelTouchThrow() {
  forget(presses.throw)
  aim.on = false
  aim.lingersFor = 0
}

export function tiltTouchStick(x: number, y: number) {
  stick.x = x
  stick.y = y
}

export function addTouchLook(x: number, y: number) {
  look.x += x
  look.y += y
}

export function takeTouchLook() {
  takenLook.x = look.x
  takenLook.y = look.y
  look.x = 0
  look.y = 0
  return takenLook
}

export function releaseTouchPad() {
  for (const press of Object.values(presses)) forget(press)
  cancelTouchThrow()
  tiltTouchStick(0, 0)
  takeTouchLook()
}

function createPress(): Press {
  return { down: false, shown: false, edges: [] }
}

function showNextEdge(press: Press) {
  press.shown = press.edges.shift() ?? press.shown
}

function forget(press: Press) {
  press.down = false
  press.shown = false
  press.edges.length = 0
}
