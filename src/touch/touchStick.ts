import { eventChannel } from "@/events/eventChannel"
import { tiltTouchStick } from "@/input/touchPad"
import { type StagePoint, stageSize } from "./stage"
import { touchFeel } from "./touchFeel"

export type StickView = { base: StagePoint; knob: StagePoint }

const EDGE_MARGIN = 12

const REACH_OF_A_FIXED_STICK = 1.5

export const stickMoved = eventChannel<StickView | null>()

export const stickRest: StagePoint = { x: 0, y: 0 }

let held: StickView | null = null

export function stickTakes(finger: StagePoint) {
  if (held) return false
  if (touchFeel.stickFloats) return finger.x < stageSize().width * touchFeel.stickSide
  const away = Math.hypot(finger.x - stickRest.x, finger.y - stickRest.y)
  return away < touchFeel.stickRadius * REACH_OF_A_FIXED_STICK
}

export function holdStick(finger: StagePoint) {
  leanStick(touchFeel.stickFloats ? keptOnStage(finger) : { ...stickRest }, finger)
}

export function moveStick(finger: StagePoint) {
  if (!held) return
  const { base } = held
  const across = finger.x - base.x
  const down = finger.y - base.y
  const reach = Math.hypot(across, down)
  const overshoot = reach - touchFeel.stickRadius
  const pulled = touchFeel.stickFloats && touchFeel.stickFollows && overshoot > 0
  if (!pulled) {
    leanStick(base, finger)
    return
  }
  const share = overshoot / reach
  leanStick({ x: base.x + across * share, y: base.y + down * share }, finger)
}

export function letGoOfStick() {
  show(null)
  tiltTouchStick(0, 0)
}

function keptOnStage({ x, y }: StagePoint) {
  const { width, height } = stageSize()
  const inset = touchFeel.stickRadius + EDGE_MARGIN
  return {
    x: Math.min(Math.max(x, inset), width - inset),
    y: Math.min(Math.max(y, inset), height - inset),
  }
}

function leanStick(base: StagePoint, finger: StagePoint) {
  const { stickRadius } = touchFeel
  const across = finger.x - base.x
  const down = finger.y - base.y
  const reach = Math.hypot(across, down)
  const shown = stickRadius / Math.max(reach, stickRadius)
  show({ base, knob: { x: base.x + across * shown, y: base.y + down * shown } })
  const tilt = tiltAt(reach / stickRadius)
  if (tilt === 0) tiltTouchStick(0, 0)
  else tiltTouchStick((across / reach) * tilt, (-down / reach) * tilt)
}

function show(view: StickView | null) {
  held = view
  stickMoved.emit(view)
}

function tiltAt(reach: number) {
  const { deadZone, fullTiltAt } = touchFeel
  if (reach <= deadZone) return 0
  if (reach >= fullTiltAt) return 1
  return (reach - deadZone) / (fullTiltAt - deadZone)
}
