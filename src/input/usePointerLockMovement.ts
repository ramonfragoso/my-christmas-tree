import { useCallback, useEffect, useRef } from "react"
import { lockPointer, setPointerLockTarget } from "./pointerLockTarget"

export type PointerMovement = { x: number; y: number }

export function usePointerLockMovement(target: HTMLElement, mayLock: () => boolean) {
  const movement = useRef<PointerMovement>({ x: 0, y: 0 })
  const taken = useRef<PointerMovement>({ x: 0, y: 0 })

  useEffect(() => {
    function lockIfAllowed() {
      if (mayLock()) lockPointer()
    }

    function handleMouseMove(event: MouseEvent) {
      if (document.pointerLockElement !== target) return
      movement.current.x += event.movementX
      movement.current.y += event.movementY
    }

    setPointerLockTarget(target)
    target.addEventListener("click", lockIfAllowed)
    document.addEventListener("mousemove", handleMouseMove)

    return () => {
      setPointerLockTarget(null)
      target.removeEventListener("click", lockIfAllowed)
      document.removeEventListener("mousemove", handleMouseMove)
    }
  }, [target, mayLock])

  return useCallback((): PointerMovement => {
    taken.current.x = movement.current.x
    taken.current.y = movement.current.y
    movement.current.x = 0
    movement.current.y = 0
    return taken.current
  }, [])
}
