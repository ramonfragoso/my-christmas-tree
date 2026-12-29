import { useThree } from "@react-three/fiber"
import { useEffect } from "react"
import { currentDraft } from "./courseDraft"
import { itemsOf } from "./courseItems"
import { editorMode } from "./editorMode"
import { currentMarquee, itemsTouching, rectangleBetween, showMarquee } from "./marquee"
import { finishSceneClick, gizmoGrip, selectItems } from "./piecePicking"

const CAPTURE = true

const DRAG_PIXELS = 5

const PRIMARY_BUTTON = 0

const PRIMARY_HELD = 1

export function useScenePicking() {
  const canvas = useThree((state) => state.gl.domElement)
  const readState = useThree((state) => state.get)

  useEffect(() => {
    const pressedAt = { x: 0, y: 0 }
    let drawing = false

    function freshPress(event: PointerEvent) {
      gizmoGrip.busy = false
      gizmoGrip.drewMarquee = false
      pressedAt.x = event.clientX
      pressedAt.y = event.clientY
      drawing =
        event.button === PRIMARY_BUTTON && event.target === canvas && editorMode() === "edit"
    }

    function draw(event: PointerEvent) {
      if (!drawing) return
      const draft = currentDraft()
      if (gizmoGrip.busy || !draft || !(event.buttons & PRIMARY_HELD)) {
        stopDrawing()
        return
      }
      if (!currentMarquee() && !isDrag(event)) return
      gizmoGrip.drewMarquee = true
      const area = rectangleBetween(pressedAt, { x: event.clientX, y: event.clientY })
      const bounds = canvas.getBoundingClientRect()
      showMarquee({
        area,
        caught: itemsTouching(area, itemsOf(draft.course), readState().camera, bounds),
      })
    }

    function finishDrawing(event: PointerEvent) {
      const marquee = currentMarquee()
      if (event.button !== PRIMARY_BUTTON || !drawing) return
      stopDrawing()
      if (marquee) selectItems(marquee.caught, event.shiftKey)
    }

    function cancelDrawing(event: KeyboardEvent) {
      if (event.code !== "Escape" || !currentMarquee()) return
      event.stopPropagation()
      stopDrawing()
    }

    function stopDrawing() {
      drawing = false
      showMarquee(null)
    }

    function finishClick(event: MouseEvent) {
      finishSceneClick(event.target === canvas && !isDrag(event), event.shiftKey)
    }

    function isDrag(event: MouseEvent) {
      return Math.hypot(event.clientX - pressedAt.x, event.clientY - pressedAt.y) > DRAG_PIXELS
    }

    window.addEventListener("pointerdown", freshPress, CAPTURE)
    window.addEventListener("pointermove", draw)
    window.addEventListener("pointerup", finishDrawing)
    window.addEventListener("pointercancel", stopDrawing)
    window.addEventListener("keydown", cancelDrawing, CAPTURE)
    window.addEventListener("click", finishClick)
    return () => {
      window.removeEventListener("pointerdown", freshPress, CAPTURE)
      window.removeEventListener("pointermove", draw)
      window.removeEventListener("pointerup", finishDrawing)
      window.removeEventListener("pointercancel", stopDrawing)
      window.removeEventListener("keydown", cancelDrawing, CAPTURE)
      window.removeEventListener("click", finishClick)
      showMarquee(null)
    }
  }, [canvas, readState])
}
