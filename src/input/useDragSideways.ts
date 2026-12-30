import { type PointerEvent, useRef } from "react"
import { pointOnStage, type StagePoint } from "@/touch/stage"

export function useDragSideways(onDrag: (pixels: number) => void) {
  const finger = useRef<{ pointer: number; at: StagePoint } | null>(null)

  function letGo(event: PointerEvent) {
    if (finger.current?.pointer === event.pointerId) finger.current = null
  }

  return {
    onPointerDown(event: PointerEvent) {
      if (finger.current) return
      event.currentTarget.setPointerCapture(event.pointerId)
      finger.current = { pointer: event.pointerId, at: pointOnStage(event) }
    },
    onPointerMove(event: PointerEvent) {
      if (finger.current?.pointer !== event.pointerId) return
      const at = pointOnStage(event)
      onDrag(at.x - finger.current.at.x)
      finger.current.at = at
    },
    onPointerUp: letGo,
    onPointerCancel: letGo,
  }
}
