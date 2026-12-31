import { useEffect, useRef } from "react"
import { leaveToTitle, restartGame, resumeGame, usePaused } from "@/gameFlow/gameFlow"
import { useJukeboxMenuOpen } from "@/jukebox/jukeboxMenu"
import { OptionsPanel } from "@/options/OptionsPanel"
import { CandyButton } from "@/ui/CandyButton"
import { CoatPanel } from "@/ui/CoatPanel"
import { Hints } from "@/ui/Hints"
import { playInterfaceSound } from "@/ui/interfaceSounds"
import { useMenuFocus } from "@/ui/useMenuFocus"
import { showPausePage, usePausePage } from "./pausePage"
import "./pause.css"

const HINTS = [
  { controls: ["choose", "confirm"], does: "Choose" },
  { controls: ["cancel"], does: "Resume" },
] as const

export function PauseMenu() {
  return usePaused() ? <OpenPauseMenu /> : null
}

function OpenPauseMenu() {
  const showingOptions = usePausePage() === "options"
  const jukeboxOpen = useJukeboxMenuOpen()
  useEffect(() => () => showPausePage("choices"), [])

  return (
    <div className="pause-screen">
      {showingOptions ? (
        <OptionsPanel onClose={() => showPausePage("choices")} />
      ) : (
        !jukeboxOpen && <PauseChoices onOptions={() => showPausePage("options")} />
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
