import { useEffect, useRef } from "react"
import { useCollectedStars } from "@/courseStars/collectedStars"
import { leaveToTitle, restartGame, resumeGame, startOver, usePaused } from "@/gameFlow/gameFlow"
import { useGameMode } from "@/gameMode/gameMode"
import { mayStartOver } from "@/timeTrial/attempt"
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

const QUESTION_HINTS = [
  { controls: ["choose", "confirm"], does: "Choose" },
  { controls: ["cancel"], does: "Keep" },
] as const

export function PauseMenu() {
  return usePaused() ? <OpenPauseMenu /> : null
}

function OpenPauseMenu() {
  const page = usePausePage()
  const jukeboxOpen = useJukeboxMenuOpen()
  useEffect(() => () => showPausePage("choices"), [])

  return (
    <div className="pause-screen">
      {page === "options" && <OptionsPanel onClose={() => showPausePage("choices")} />}
      {page === "restart" && <RestartQuestion onKeep={() => showPausePage("choices")} />}
      {page === "choices" && !jukeboxOpen && <PauseChoices />}
    </div>
  )
}

function PauseChoices() {
  const panel = useRef<HTMLDivElement>(null)
  const trying = useGameMode() === "timeTrial"
  const starsToLose = useCollectedStars().size > 0

  function restart() {
    if (trying && mayStartOver()) startOver()
    else if (!trying && starsToLose) showPausePage("restart")
    else restartGame()
  }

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
        <CandyButton onClick={() => showPausePage("options")}>Options</CandyButton>
        <CandyButton onClick={restart}>Restart</CandyButton>
        <CandyButton sound="uiBack" onClick={leaveToTitle}>
          Title Screen
        </CandyButton>
      </div>
      <Hints hints={HINTS} />
    </CoatPanel>
  )
}

function RestartQuestion({ onKeep }: { onKeep: () => void }) {
  const panel = useRef<HTMLDivElement>(null)

  function keepByButton() {
    playInterfaceSound("uiBack")
    onKeep()
  }

  useMenuFocus(panel, { cancel: keepByButton })

  return (
    <CoatPanel ref={panel} title="Restart?" className="pause-panel arrives">
      <p className="pause-question">You lose every Star you found.</p>
      <div className="pause-choices">
        <CandyButton tone="green" sound="uiBack" first onClick={onKeep}>
          Keep
        </CandyButton>
        <CandyButton sound="uiConfirm" onClick={restartGame}>
          Restart
        </CandyButton>
      </div>
      <Hints hints={QUESTION_HINTS} />
    </CoatPanel>
  )
}
