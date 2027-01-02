import { useEffect, useRef, type RefObject } from "react"
import { isTyping } from "./typing"

export type HeldKeys = ReadonlySet<string>

export const MOUSE_PRIMARY = "MousePrimary"

export const MOUSE_SECONDARY = "MouseSecondary"

const BUTTON_KEYS: Record<number, string> = { 0: MOUSE_PRIMARY, 2: MOUSE_SECONDARY }

const GAME_KEYS = new Set(["Space"])

export function useHeldKeys(): RefObject<HeldKeys> {
  const held = useRef(new Set<string>())

  useEffect(() => {
    const keys = held.current

    function handleKeyDown(event: KeyboardEvent) {
      if (isTyping(event)) return
      keepFromPage(event)
      keys.add(event.code)
    }

    function handleKeyUp(event: KeyboardEvent) {
      keepFromPage(event)
      keys.delete(event.code)
    }

    function handleMouseDown(event: MouseEvent) {
      const key = BUTTON_KEYS[event.button]
      if (key && document.pointerLockElement) keys.add(key)
    }

    function handleMouseUp(event: MouseEvent) {
      const key = BUTTON_KEYS[event.button]
      if (key) keys.delete(key)
    }

    function handleContextMenu(event: MouseEvent) {
      if (document.pointerLockElement) event.preventDefault()
    }

    function releaseAll() {
      keys.clear()
    }

    window.addEventListener("keydown", handleKeyDown)
    window.addEventListener("keyup", handleKeyUp)
    window.addEventListener("mousedown", handleMouseDown)
    window.addEventListener("mouseup", handleMouseUp)
    window.addEventListener("contextmenu", handleContextMenu)
    window.addEventListener("blur", releaseAll)

    return () => {
      window.removeEventListener("keydown", handleKeyDown)
      window.removeEventListener("keyup", handleKeyUp)
      window.removeEventListener("mousedown", handleMouseDown)
      window.removeEventListener("mouseup", handleMouseUp)
      window.removeEventListener("contextmenu", handleContextMenu)
      window.removeEventListener("blur", releaseAll)
    }
  }, [])

  return held
}

function keepFromPage(event: KeyboardEvent) {
  if (GAME_KEYS.has(event.code) && !isTyping(event)) event.preventDefault()
}
