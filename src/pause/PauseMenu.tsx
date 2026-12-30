import { useRef, useState } from "react"
import { leaveToTitle, restartGame, resumeGame, usePaused } from "@/gameFlow/gameFlow"
import { OptionsPanel } from "@/options/OptionsPanel"
import { CandyButton } from "@/ui/CandyButton"
import { CoatPanel } from "@/ui/CoatPanel"
import { Hints } from "@/ui/Hints"
import { playInterfaceSound } from "@/ui/interfaceSounds"
import { useMenuFocus } from "@/ui/useMenuFocus"
import "./pause.css"

const HINTS = [
  { controls: ["choose", "confirm"], does: "Choose" },
  { controls: ["cancel"], does: "Resume" },
] as const

export function PauseMenu() {
  return usePaused() ? <OpenPauseMenu /> : null
}

function OpenPauseMenu() {
  const [showingOptions, setShowingOptions] = useState(false)

  return (
    <div className="pause-screen">
      {showingOptions ? (
        <OptionsPanel onClose={() => setShowingOptions(false)} />
      ) : (
        <PauseChoices onOptions={() => setShowingOptions(true)} />
      )}
    </div>
  )
}

function PauseChoices({ onOptions }: { onOptions: () => void }) {
  const panel = useRef<HTMLDivElement>(null)

  function resumeByButton() {
    playInterfaceSound("uiBack")
    resumeGame()
  }

  useMenuFocus(panel, { cancel: resumeByButton })

  return (
    <CoatPanel ref={panel} title="Paused" className="pause-panel arrives">
      <div className="pause-choices">
        <CandyButton tone="green" sound="uiConfirm" first onClick={resumeGame}>
          Resume
        </CandyButton>
        <CandyButton onClick={onOptions}>Options</CandyButton>
        <CandyButton onClick={restartGame}>Restart</CandyButton>
        <CandyButton sound="uiBack" onClick={leaveToTitle}>
          Title Screen
        </CandyButton>
      </div>
      <Hints hints={HINTS} />
    </CoatPanel>
  )
}
