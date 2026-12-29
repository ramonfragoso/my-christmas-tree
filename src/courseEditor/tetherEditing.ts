import type { Vector3Tuple } from "three"
import { DEFAULT_SLACK, type Prop, rounded, roundedTriple } from "@/courses/course"
import { valueStore } from "@/events/valueStore"
import { changeCourse } from "./courseDraft"
import { changeItems, isProp } from "./courseItems"
import type { Axis } from "./pieceEditing"

const placingStore = valueStore<number | null>(null)

export const useTetherPlacing = placingStore.use

export const tetherPlacing = placingStore.get

export function startTyingTether(index: number) {
  placingStore.set(index)
}

export function stopTyingTether() {
  placingStore.set(null)
}

export function tieTether(index: number, to: Vector3Tuple) {
  changeTarget(index, (prop) => ({
    ...prop,
    tether: { to: roundedTriple(to), slack: prop.tether?.slack ?? DEFAULT_SLACK },
  }))
}

export function untieTether(index: number) {
  changeTarget(index, ({ tether, ...prop }) => prop)
}

export function setTetherPoint(index: number, axis: Axis, value: number) {
  changeTarget(index, (prop) => {
    if (!prop.tether) return prop
    const to: Vector3Tuple = [...prop.tether.to]
    to[axis] = value
    return { ...prop, tether: { ...prop.tether, to } }
  })
}

export function setTetherSlack(index: number, value: number) {
  changeTarget(index, (prop) =>
    prop.tether
      ? { ...prop, tether: { ...prop.tether, slack: rounded(Math.max(value, 0)) } }
      : prop,
  )
}

function changeTarget(index: number, change: (prop: Prop) => Prop) {
  changeCourse((course) =>
    changeItems(course, (item, at) =>
      at === index && isProp(item) && item.kind === "target" ? change(item) : item,
    ),
  )
}
