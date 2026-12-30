import { useEffect } from "react"
import { isPaused, pauseGame, resumeGame } from "@/gameFlow/gameFlow"
import { readGamepad } from "@/input/gamepad"
import { isPanelOpen } from "@/input/openPanel"
import { createPadReader } from "@/input/padButtons"
import { chosenOrbKind } from "@/orbs/orbPlacing"

const PAUSE_KEY = "Escape"

const NO_TIME = 0

export function usePauseButton() {
  useEffect(() => {
    const reader = createPadReader()
    let frame = 0
    let lastLocked: Element | null = null

    function handleKey(event: KeyboardEvent) {
      if (event.code === PAUSE_KEY && !event.repeat) pauseGame(null)
    }

    function handleLock() {
      const locked = document.pointerLockElement
      if (locked) lastLocked = locked
      else if (!isPanelOpen() && chosenOrbKind() === null) pauseGame(lastLocked)
    }

    function poll() {
      frame = requestAnimationFrame(poll)
      reader.update(readGamepad(), NO_TIME)
      if (!reader.pressed("start")) return
      if (isPaused()) resumeGame()
      else pauseGame(document.pointerLockElement)
    }

    window.addEventListener("keydown", handleKey)
    document.addEventListener("pointerlockchange", handleLock)
    frame = requestAnimationFrame(poll)
    return () => {
      window.removeEventListener("keydown", handleKey)
      document.removeEventListener("pointerlockchange", handleLock)
      cancelAnimationFrame(frame)
    }
  }, [])
}
