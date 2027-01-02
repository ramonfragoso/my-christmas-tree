import { type MouseEvent, useEffect, useState } from "react"
import { ControlGlyph } from "@/controls/ControlGlyph"
import { useCurtain } from "@/gameFlow/gameFlow"
import { CandyButton } from "@/ui/CandyButton"
import { playInterfaceSound } from "@/ui/interfaceSounds"
import "./checkpointButton.css"
import "./checkpointLamp.css"
import { returnToCheckpoint } from "./returnToCheckpoint"
import { savedCheckpoint } from "./savedCheckpoint"

const APPEARS_AFTER = 700

export function CheckpointButton() {
  const reached = savedCheckpoint.use() !== null
  return reached ? <ReachedCheckpointButton /> : null
}

function ReachedCheckpointButton() {
  if (!useAppeared()) return null

  return (
    <div className="ui checkpoint-button">
      <CandyButton
        tabIndex={-1}
        aria-label="Return to checkpoint"
        sound="uiReturn"
        onMouseDown={keepFocusInTheGame}
        onClick={returnToCheckpoint}
      >
        <span className="checkpoint-lamp" />
        <span className="checkpoint-word">Checkpoint</span>
        <ReturnIcon />
      </CandyButton>
      <span className="checkpoint-glyph">
        <ControlGlyph control="checkpoint" />
      </span>
    </div>
  )
}

function useAppeared() {
  const [appeared, setAppeared] = useState(false)
  const curtainOpen = useCurtain() === "open"

  useEffect(() => {
    if (appeared || !curtainOpen) return
    const appearing = window.setTimeout(() => {
      setAppeared(true)
      playInterfaceSound("uiAppear")
    }, APPEARS_AFTER)
    return () => window.clearTimeout(appearing)
  }, [appeared, curtainOpen])

  return appeared
}

function keepFocusInTheGame(event: MouseEvent) {
  event.preventDefault()
}

function ReturnIcon() {
  return (
    <svg
      className="checkpoint-return"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M9 5L4 10l5 5M4 10h10a5 5 0 0 1 0 10h-3" />
    </svg>
  )
}
