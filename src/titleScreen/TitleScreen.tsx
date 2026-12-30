import { useRef, useState } from "react"
import { startGame, useCurtain, useGameScreen } from "@/gameFlow/gameFlow"
import { OptionsPanel } from "@/options/OptionsPanel"
import { HomeScreenHint } from "@/touch/HomeScreenHint"
import { CandyButton } from "@/ui/CandyButton"
import { Hints } from "@/ui/Hints"
import { Logo } from "@/ui/Logo"
import { Snowfall } from "@/ui/Snowfall"
import { useMenuFocus } from "@/ui/useMenuFocus"
import "./titleScreen.css"

const HINTS = [{ controls: ["choose", "confirm"], does: "Choose" }] as const

export function TitleScreen() {
  return useGameScreen() === "title" ? <ShownTitleScreen /> : null
}

function ShownTitleScreen() {
  const [showingOptions, setShowingOptions] = useState(false)
  const leaving = useCurtain() === "closing"

  return (
    <div className="ui title-screen" data-leaving={leaving}>
      <div className="title-shade" />
      <Snowfall />
      {showingOptions ? (
        <div className="title-options">
          <OptionsPanel onClose={() => setShowingOptions(false)} />
        </div>
      ) : (
        <TitleChoices onOptions={() => setShowingOptions(true)} />
      )}
    </div>
  )
}

function TitleChoices({ onOptions }: { onOptions: () => void }) {
  const column = useRef<HTMLDivElement>(null)
  useMenuFocus(column, {})

  return (
    <div ref={column} className="title-column">
      <Logo className="title-logo" />
      <div className="title-choices">
        <CandyButton
          size="large"
          sound="uiConfirm"
          first
          className="title-play fluffy"
          onClick={startGame}
        >
          Play
        </CandyButton>
        <CandyButton tone="green" className="title-second" onClick={onOptions}>
          Options
        </CandyButton>
      </div>
      <Hints hints={HINTS} />
      <HomeScreenHint />
    </div>
  )
}
