import { useEffect, useRef } from "react"
import type { Rival } from "@/ghosts/rival"
import { formatTime } from "@/timeTrial/trialTime"
import type { LeaderboardEntry, Standing } from "@/timeTrial/trialRequests"
import { CandyButton } from "@/ui/CandyButton"
import { CoatPanel } from "@/ui/CoatPanel"
import { Hints } from "@/ui/Hints"
import { playInterfaceSound } from "@/ui/interfaceSounds"
import { StarIcon } from "@/ui/StarIcon"
import { useMenuFocus } from "@/ui/useMenuFocus"
import { DeviceIcon } from "./DeviceIcon"
import { loadLeaderboard, useLeaderboard } from "./leaderboardStore"
import "./leaderboard.css"

const HINTS = [
  { controls: ["confirm"], does: "Race the ghost" },
  { controls: ["cancel"], does: "Back" },
] as const

type LeaderboardPanelProps = { onClose: () => void; onRace: (rival: Rival) => void }

export function LeaderboardPanel({ onClose, onRace }: LeaderboardPanelProps) {
  const panel = useRef<HTMLDivElement>(null)
  const view = useLeaderboard()
  useEffect(() => void loadLeaderboard(), [])

  useMenuFocus(panel, {
    cancel() {
      playInterfaceSound("uiBack")
      onClose()
    },
    startsAgainWith: view.state,
  })

  return (
    <CoatPanel ref={panel} title="Leaderboard" className="leaderboard-panel arrives">
      {view.state === "loading" && (
        <div className="leaderboard-message" role="status">
          <span className="leaderboard-spinner">
            <StarIcon />
          </span>
          Loading the times…
        </div>
      )}
      {view.state === "failed" && (
        <div className="leaderboard-message" role="status">
          The times did not arrive.
          <CandyButton first onClick={() => void loadLeaderboard()}>
            Try again
          </CandyButton>
        </div>
      )}
      {view.state === "shown" && view.board.entries.length === 0 && (
        <p className="leaderboard-message">No times yet. Be the first!</p>
      )}
      {view.state === "shown" && view.board.entries.length > 0 && (
        <Times entries={view.board.entries} mine={view.mine} onRace={onRace} />
      )}
      <div className="leaderboard-foot">
        <Hints hints={HINTS} />
        <CandyButton tone="green" sound="uiBack" onClick={onClose}>
          Back
        </CandyButton>
      </div>
    </CoatPanel>
  )
}

type TimesProps = {
  entries: readonly LeaderboardEntry[]
  mine: Standing | null
  onRace: (rival: Rival) => void
}

function Times({ entries, mine, onRace }: TimesProps) {
  const listed = mine !== null && entries.some(({ attempt }) => attempt === mine.attempt)

  return (
    <>
      <p className="leaderboard-note">Pick a time to race its ghost</p>
      <div className="scrolls leaderboard-times">
        {entries.map((entry, index) => (
          <TimeRow
            key={entry.attempt}
            entry={entry}
            rank={index + 1}
            mine={entry.attempt === mine?.attempt}
            first={index === 0}
            onRace={onRace}
          />
        ))}
      </div>
      {mine && !listed && <TimeRow entry={mine} rank={mine.rank} mine onRace={onRace} />}
    </>
  )
}

type TimeRowProps = {
  entry: LeaderboardEntry
  rank: number
  mine: boolean
  first?: boolean
  onRace: (rival: Rival) => void
}

function TimeRow({ entry, rank, mine, first = false, onRace }: TimeRowProps) {
  const { attempt, name, timeMs, device } = entry

  return (
    <button
      type="button"
      className="row row-switch leaderboard-time"
      data-mine={mine}
      data-rank={rank}
      data-first={first || undefined}
      data-sound="uiConfirm"
      onClick={() => onRace({ attempt, name })}
    >
      <span className="leaderboard-rank">{rank}</span>
      <bdi className="leaderboard-name">{name}</bdi>
      {mine && <span className="leaderboard-you">You</span>}
      <DeviceIcon device={device} />
      <span className="trial-digits">{formatTime(timeMs)}</span>
    </button>
  )
}
