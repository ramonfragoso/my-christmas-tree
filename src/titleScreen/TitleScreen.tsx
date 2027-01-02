import { useEffect, useRef, useState } from "react"
import { X_PROFILE } from "@/credits/credits"
import { XLink, XLogo } from "@/credits/XLink"
import { startGame, useCurtain, useGameScreen } from "@/gameFlow/gameFlow"
import { chooseRival, type Rival } from "@/ghosts/rival"
import { LeaderboardPanel } from "@/leaderboard/LeaderboardPanel"
import { OptionsPanel } from "@/options/OptionsPanel"
import { wakeServer } from "@/timeTrial/connection"
import { HomeScreenHint } from "@/touch/HomeScreenHint"
import { CandyButton } from "@/ui/CandyButton"
import { Hints } from "@/ui/Hints"
import { Logo } from "@/ui/Logo"
import { ModeButton } from "@/ui/ModeButton"
import { StopwatchPicture, TreePicture, TrophyPicture } from "@/ui/modeIcons"
import { Snowfall } from "@/ui/Snowfall"
import { useMenuFocus } from "@/ui/useMenuFocus"
import { ModeMenu } from "./ModeMenu"
import "./titleScreen.css"

type TitlePage = "choices" | "options" | "modes" | "timeTrial" | "leaderboard"

const HINTS = [{ controls: ["choose", "confirm"], does: "Choose" }] as const

export function TitleScreen({ timeTrialOffered }: { timeTrialOffered: boolean }) {
  return useGameScreen() === "title" ? (
    <ShownTitleScreen timeTrialOffered={timeTrialOffered} />
  ) : null
}

function ShownTitleScreen({ timeTrialOffered }: { timeTrialOffered: boolean }) {
  const [page, setPage] = useState<TitlePage>("choices")
  const leaving = useCurtain() === "closing"

  function play() {
    if (timeTrialOffered) setPage("modes")
    else startGame("decorate")
  }

  return (
    <div className="ui title-screen" data-leaving={leaving}>
      <div className="title-shade" />
      <Snowfall />
      {page === "choices" && <TitleChoices onPlay={play} onOptions={() => setPage("options")} />}
      {page === "options" && (
        <div className="title-options">
          <OptionsPanel onClose={() => setPage("choices")} />
        </div>
      )}
      {page === "modes" && (
        <ModeMenu key={page} onBack={() => setPage("choices")}>
          <ModeButton
            name="Decorate the Tree"
            tone="green"
            icon={<TreePicture />}
            sound="uiConfirm"
            first
            onClick={() => startGame("decorate")}
          />
          <ModeButton
            name="Time Trial"
            tone="red"
            icon={<StopwatchPicture />}
            onClick={() => setPage("timeTrial")}
          />
        </ModeMenu>
      )}
      {page === "timeTrial" && (
        <TimeTrialMenu
          onBack={() => setPage("modes")}
          onLeaderboard={() => setPage("leaderboard")}
        />
      )}
      {page === "leaderboard" && (
        <div className="title-options">
          <LeaderboardPanel onClose={() => setPage("timeTrial")} onRace={race} />
        </div>
      )}
    </div>
  )
}

function race(rival: Rival | null) {
  chooseRival(rival)
  startGame("timeTrial")
}

type TimeTrialMenuProps = { onBack: () => void; onLeaderboard: () => void }

function TimeTrialMenu({ onBack, onLeaderboard }: TimeTrialMenuProps) {
  useEffect(wakeServer, [])

  return (
    <ModeMenu onBack={onBack}>
      <ModeButton
        name="New attempt"
        tone="red"
        icon={<StopwatchPicture />}
        sound="uiConfirm"
        first
        onClick={() => race(null)}
      />
      <ModeButton
        name="Leaderboard"
        tone="green"
        icon={<TrophyPicture />}
        onClick={onLeaderboard}
      />
    </ModeMenu>
  )
}

type TitleChoicesProps = { onPlay: () => void; onOptions: () => void }

function TitleChoices({ onPlay, onOptions }: TitleChoicesProps) {
  const menu = useRef<HTMLDivElement>(null)
  useMenuFocus(menu, {})

  return (
    <div ref={menu}>
      <div className="title-column">
        <Logo className="title-logo" />
        <div className="title-choices">
          <CandyButton
            size="large"
            sound="uiConfirm"
            first
            className="title-play fluffy"
            onClick={onPlay}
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
      <XLink className="candy title-follow">
        <XLogo />
        {X_PROFILE.handle}
      </XLink>
    </div>
  )
}
