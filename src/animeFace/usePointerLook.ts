import { useEffect } from "react"
import type { AnimeFace } from "./AnimeFace"
import { pointerLook } from "./faceLook"

export function usePointerLook(face: AnimeFace, following: boolean) {
  useEffect(() => {
    if (!following) return
    const follow = (event: PointerEvent) => {
      face.setLook(pointerLook(event.clientX, event.clientY, innerWidth, innerHeight))
    }
    window.addEventListener("pointermove", follow)
    return () => window.removeEventListener("pointermove", follow)
  }, [face, following])
}
