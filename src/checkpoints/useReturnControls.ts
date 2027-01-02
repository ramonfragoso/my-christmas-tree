import { useEffect } from "react"
import { curtain, gameScreen, isPaused, startOver } from "@/gameFlow/gameFlow"
import { isTimeTrial } from "@/gameMode/gameMode"
import { readGamepad } from "@/input/gamepad"
import { isPanelOpen, panelJustUsed } from "@/input/openPanel"
import { createPadReader } from "@/input/padButtons"
import { isTyping } from "@/input/typing"
import { pausePage } from "@/pause/pausePage"
import { mayStartOver } from "@/timeTrial/attempt"
import { playInterfaceSound } from "@/ui/interfaceSounds"
import { returnToCheckpoint } from "./returnToCheckpoint"
import { savedCheckpoint } from "./savedCheckpoint"

const RETURN_KEY = "KeyR"

const RETURN_BUTTON = "east"

const START_OVER_WITH = "leftBumper"

const NO_TIME = 0

export function useReturnControls() {
  useEffect(() => {
    const reader = createPadReader()
    let frame = 0
    reader.update(readGamepad(), NO_TIME)

    function handleKey(event: KeyboardEvent) {
      const withModifier = event.ctrlKey || event.metaKey || event.altKey
      if (event.code !== RETURN_KEY || event.repeat || withModifier || isTyping(event)) return
      if (isPanelOpen() && !isChoosingInPause()) return
      goBack(event.shiftKey)
    }

    function poll() {
      frame = requestAnimationFrame(poll)
      reader.update(readGamepad(), NO_TIME)
      if (reader.pressed(RETURN_BUTTON) && !panelJustUsed()) goBack(reader.held(START_OVER_WITH))
    }

    window.addEventListener("keydown", handleKey)
    frame = requestAnimationFrame(poll)
    return () => {
      window.removeEventListener("keydown", handleKey)
      cancelAnimationFrame(frame)
    }
  }, [])
}

function goBack(toTheStart: boolean) {
  if (gameScreen() !== "playing" || curtain() !== "open") return
  if (toTheStart && isTimeTrial()) {
    if (!mayStartOver()) return
    playInterfaceSound("uiReturn")
    startOver()
  } else if (savedCheckpoint.get()) {
    playInterfaceSound("uiReturn")
    returnToCheckpoint()
  }
}

function isChoosingInPause() {
  return isPaused() && pausePage() === "choices"
}
