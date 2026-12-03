import { useThree } from "@react-three/fiber"
import { useEffect } from "react"
import { finishSceneClick, gizmoGrip } from "./piecePicking"

const CAPTURE = true

const DRAG_PIXELS = 5

export function useScenePicking() {
  const canvas = useThree((state) => state.gl.domElement)

  useEffect(() => {
    const pressedAt = { x: 0, y: 0 }

    function freshPress(event: PointerEvent) {
      gizmoGrip.busy = false
      pressedAt.x = event.clientX
      pressedAt.y = event.clientY
    }

    function finishClick(event: MouseEvent) {
      const dragged =
        Math.hypot(event.clientX - pressedAt.x, event.clientY - pressedAt.y) > DRAG_PIXELS
      finishSceneClick(event.target === canvas && !dragged)
    }

    window.addEventListener("pointerdown", freshPress, CAPTURE)
    window.addEventListener("click", finishClick)
    return () => {
      window.removeEventListener("pointerdown", freshPress, CAPTURE)
      window.removeEventListener("click", finishClick)
    }
  }, [canvas])
}
