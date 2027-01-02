import { type FormEvent, useEffect, useRef, useState } from "react"
import { leaveToTitle, restartGame } from "@/gameFlow/gameFlow"
import { chooseRival, type Rival } from "@/ghosts/rival"
import { useInputDevice } from "@/input/inputDevice"
import { openPanel, usePanelOpen } from "@/input/openPanel"
import { LeaderboardPanel } from "@/leaderboard/LeaderboardPanel"
import { cleanName, LONGEST_NAME, typedName } from "@/leaderboard/playerName"
import { CandyButton } from "@/ui/CandyButton"
import { CoatPanel } from "@/ui/CoatPanel"
import { useMenuFocus } from "@/ui/useMenuFocus"
import { useAttempt } from "./attempt"
import { type AttemptResult, useAttemptResult } from "./attemptReports"
import { saveTime, type Saving } from "./saveTime"
import { StarTimes } from "./StarTimes"
import { lastName } from "./trialPlayer"
import { formatTime } from "./trialTime"
import "@/pause/pause.css"
import "./timeTrial.css"

const SHOWN_AFTER = 1700

type SavingState = "asking" | "sending" | "skipped" | Saving

export function FinishPanel() {
  const { phase, id } = useAttempt()
  return phase === "finished" ? <FinishedAttempt key={id} /> : null
}

function FinishedAttempt() {
  const [opened, setOpened] = useState(false)
  const [onLeaderboard, setOnLeaderboard] = useState(false)
  const panelOpen = usePanelOpen()

  useEffect(() => {
    if (opened || panelOpen) return
    const opening = window.setTimeout(() => {
      openPanel()
      setOpened(true)
    }, SHOWN_AFTER)
    return () => window.clearTimeout(opening)
  }, [opened, panelOpen])

  if (!opened) return null

  return (
    <div className="pause-screen">
      {onLeaderboard ? (
        <LeaderboardPanel onClose={() => setOnLeaderboard(false)} onRace={tryAgain} />
      ) : (
        <Results onLeaderboard={() => setOnLeaderboard(true)} />
      )}
    </div>
  )
}

function tryAgain(rival: Rival | null) {
  chooseRival(rival)
  restartGame()
}

function Results({ onLeaderboard }: { onLeaderboard: () => void }) {
  const panel = useRef<HTMLDivElement>(null)
  const { id, timeMs, splits } = useAttempt()
  const result = useAttemptResult()
  const [saving, setSaving] = useState<SavingState>("asking")
  const best = result?.state === "verified" && improves(timeMs, result)
  const offersSave = best && saving !== "saved" && saving !== "skipped"
  useMenuFocus(panel, { startsAgainWith: `${offersSave}${saving === "sending"}` })

  async function save(name: string) {
    setSaving("sending")
    setSaving(await saveTime(id, name))
  }

  return (
    <CoatPanel ref={panel} title="Finished!" className="finish-panel arrives">
      <p className="finish-time">{formatTime(timeMs)}</p>
      <StarTimes splits={splits} className="finish-stars" />
      {offersSave ? (
        <SaveForm saving={saving} onSave={save} onSkip={() => setSaving("skipped")} />
      ) : (
        <>
          <p className="finish-note" role="status">
            {noteOn(result, saving)}
          </p>
          <div className="finish-choices">
            <CandyButton tone="green" sound="uiConfirm" first onClick={() => tryAgain(null)}>
              New attempt
            </CandyButton>
            <CandyButton onClick={onLeaderboard}>Leaderboard</CandyButton>
            <CandyButton sound="uiBack" onClick={leaveToTitle}>
              Title Screen
            </CandyButton>
          </div>
        </>
      )}
    </CoatPanel>
  )
}

type SaveFormProps = {
  saving: SavingState
  onSave: (name: string) => void
  onSkip: () => void
}

function SaveForm({ saving, onSave, onSkip }: SaveFormProps) {
  const [name, setName] = useState(lastName)
  const typing = useInputDevice() === "keyboard"
  const sending = saving === "sending"
  const ready = cleanName(name) !== null && !sending

  function submit(event: FormEvent) {
    event.preventDefault()
    const clean = cleanName(name)
    if (clean && !sending) onSave(clean)
  }

  return (
    <form className="finish-form" onSubmit={submit}>
      <label className="finish-field">
        <span>A new best! Save it as</span>
        <input
          type="text"
          value={name}
          maxLength={LONGEST_NAME * 2}
          autoComplete="off"
          autoCapitalize="words"
          spellCheck={false}
          enterKeyHint="done"
          aria-invalid={saving === "refused"}
          data-first={typing || undefined}
          disabled={sending}
          onFocus={(event) => event.target.select()}
          onChange={(event) => setName(typedName(event.target.value))}
        />
      </label>
      <p className="finish-note" role="status">
        {saving === "refused" && "Pick another name"}
        {saving === "failed" && "It was not saved. Try again?"}
        {sending && "Saving…"}
        {saving === "asking" && "Everyone sees this name, so don't use your real one."}
      </p>
      <div className="finish-choices">
        <CandyButton type="submit" tone="green" sound="uiConfirm" first={!typing} disabled={!ready}>
          Save
        </CandyButton>
        <CandyButton sound="uiBack" disabled={sending} onClick={onSkip}>
          Skip
        </CandyButton>
      </div>
    </form>
  )
}

type Verified = Extract<AttemptResult, { state: "verified" }>

function improves(timeMs: number, { standing }: Verified) {
  return standing === null || timeMs < standing.timeMs
}

function noteOn(result: AttemptResult | null, saving: SavingState) {
  if (result === null || result.state === "checking") return "Checking your time…"
  if (result.state === "offline") return "You played offline, so this time is not ranked."
  if (result.state === "refused") return "This time could not be confirmed, so it is not ranked."
  const { standing } = result
  if (saving === "saved" && standing) return `You are number ${standing.rank}!`
  if (saving === "skipped") return "This time was not saved."
  return standing ? `Your best is ${formatTime(standing.timeMs)}, number ${standing.rank}.` : ""
}
