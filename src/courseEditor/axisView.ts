import { Matrix4, Quaternion, Vector3, type Vector3Tuple } from "three"
import { valueStore } from "@/events/valueStore"
import { flyForward, flyView, focusOn } from "./flyView"

export type ViewAxis = "x" | "y" | "z"

export type AxisView = { axis: ViewAxis; sign: 1 | -1 }

const AXIS_DIRECTIONS: Record<ViewAxis, Vector3Tuple> = {
  x: [1, 0, 0],
  y: [0, 1, 0],
  z: [0, 0, 1],
}

const SCREEN_UP_FROM_ABOVE = new Vector3(0, 0, -1)

const SCREEN_UP_FROM_THE_SIDE = new Vector3(0, 1, 0)

const ENTRY_DISTANCE = 8

const STARTING_HEIGHT = 16

const SMALLEST_HEIGHT = 1

const LARGEST_HEIGHT = 300

export const AXIS_VIEW_BACK_OFF = 250

const axisViewStore = valueStore<AxisView | null>(null)

export const useAxisView = axisViewStore.use

export const currentAxisView = axisViewStore.get

export const axisFraming = { center: new Vector3(), height: STARTING_HEIGHT }

const facing = new Quaternion()

const turning = new Matrix4()

const toCamera = new Vector3()

const origin = new Vector3()

export function lookAlongAxis(axis: ViewAxis) {
  const shown = axisViewStore.get()
  const sign = shown?.axis === axis && shown.sign === 1 ? -1 : 1
  showAxisView({ axis, sign })
}

export function showAxisView(view: AxisView) {
  if (!axisViewStore.get()) {
    axisFraming.center.copy(flyView.position).addScaledVector(flyForward(), ENTRY_DISTANCE)
  }
  axisViewStore.set(view)
}

export function leaveAxisView() {
  if (!axisViewStore.get()) return
  focusOn(axisFraming.center.toArray())
  axisViewStore.set(null)
}

export function isSameView(view: AxisView, other: AxisView | null) {
  return other?.axis === view.axis && other.sign === view.sign
}

export function towardCamera({ axis, sign }: AxisView) {
  return toCamera.fromArray(AXIS_DIRECTIONS[axis]).multiplyScalar(sign)
}

export function axisViewFacing(view: AxisView) {
  const screenUp = view.axis === "y" ? SCREEN_UP_FROM_ABOVE : SCREEN_UP_FROM_THE_SIDE
  turning.lookAt(towardCamera(view), origin, screenUp)
  return facing.setFromRotationMatrix(turning)
}

export function zoomAxisView(factor: number) {
  axisFraming.height = Math.min(
    Math.max(axisFraming.height * factor, SMALLEST_HEIGHT),
    LARGEST_HEIGHT,
  )
}

export function centerAxisView(target: Vector3Tuple) {
  axisFraming.center.fromArray(target)
}
