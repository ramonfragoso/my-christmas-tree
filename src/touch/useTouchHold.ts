import { type PointerEvent, useEffect, useRef } from "react"
import { addTouchLook } from "@/input/touchPad"
import { buzz, LIGHT_BUZZ } from "./buzz"
import { pointOnStage, type StagePoint } from "./stage"
import { touchFeel } from "./touchFeel"

type TouchHold = {
  press: () => void
  release: (event: PointerEvent<HTMLElement>) => void
  lose: () => void
}

type Held = {
  pointer: number
  at: StagePoint
  from: StagePoint
  looks: boolean
}

export function useTouchHold(hold: TouchHold) {
  const held = useRef<Held | null>(null)
  const latest = useRef(hold)

  useEffect(() => {
    latest.current = hold
  }, [hold])

  useEffect(
    () => () => {
      if (held.current) latest.current.lose()
      held.current = null
    },
    [],
  )

  function onPointerDown(event: PointerEvent<HTMLElement>) {
    if (held.current) return
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    const at = pointOnStage(event)
    held.current = {
      pointer: event.pointerId,
      at,
      from: at,
      looks: false,
    }
    hold.press()
    buzz(LIGHT_BUZZ)
  }

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    const finger = held.current
    if (finger?.pointer !== event.pointerId) return
    const at = pointOnStage(event)
    if (finger.looks) addTouchLook(at.x - finger.at.x, at.y - finger.at.y)
    else
      finger.looks =
        Math.hypot(at.x - finger.from.x, at.y - finger.from.y) > touchFeel.dragThatLooks
    finger.at = at
  }

  function onPointerUp(event: PointerEvent<HTMLElement>) {
    if (held.current?.pointer !== event.pointerId) return
    held.current = null
    hold.release(event)
  }

  function onPointerCancel(event: PointerEvent<HTMLElement>) {
    if (held.current?.pointer !== event.pointerId) return
    held.current = null
    hold.lose()
  }

  return {
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel,
    onLostPointerCapture: onPointerCancel,
  }
}
