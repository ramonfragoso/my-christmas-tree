import { pauseGame, useCurtain, useGameScreen } from "@/gameFlow/gameFlow"
import { usePanelOpen } from "@/input/openPanel"
import { PauseIcon } from "@/touch/icons"
import { useTouchDevice } from "@/touch/touchDevice"
import "./pause.css"

export function TouchPauseButton() {
  const touch = useTouchDevice()
  const playing = useGameScreen() === "playing"
  const curtainOpen = useCurtain() === "open"
  const panelOpen = usePanelOpen()
  if (!touch || !playing || !curtainOpen || panelOpen) return null

  return (
    <button
      type="button"
      tabIndex={-1}
      aria-label="Pause"
      className="touch-pause"
      data-sound="uiPress"
      onClick={() => pauseGame(null)}
    >
      <PauseIcon />
    </button>
  )
}
