import { useEffect, useRef, useState } from "react"
import { gameScreen, leaveToTitle, useCurtain, usePaused } from "@/gameFlow/gameFlow"
import { useRivalSettled } from "@/ghosts/rival"
import { closePanel, openPanel } from "@/input/openPanel"
import { preloadSounds } from "@/sound/audioEngine"
import { playSound } from "@/sound/playSound"
import { CandyButton } from "@/ui/CandyButton"
import { useMenuFocus } from "@/ui/useMenuFocus"
import { beginCountdown, startClock, useAttempt } from "./attempt"
import { waitForServer } from "./connection"
import "@/ui/ui.css"
import "./timeTrial.css"

const NOTICED_AFTER = 400

const OFFLINE_OFFERED_AFTER = 8000

const COUNTS = [
  { text: "3", at: 500, sound: "countdownBeep" },
  { text: "2", at: 1500, sound: "countdownBeep" },
  { text: "GO!", at: 2500, sound: "countdownGo" },
] as const

const LAST_COUNT = COUNTS[COUNTS.length - 1].text

const LAST_COUNT_STAYS = 900

type Wait = "short" | "noticed" | "long"

export function TrialOpening() {
  const { phase, id } = useAttempt()
  useEffect(() => preloadSounds(["countdownBeep", "countdownGo"]), [])

  return (
    <>
      {phase === "connecting" && <Connecting key={id} />}
      <Countdown />
    </>
  )
}

function Connecting() {
  const [connected, setConnected] = useState(false)
  const [wait, setWait] = useState<Wait>("short")
  const ghostSettled = useRivalSettled()
  const curtainOpen = useCurtain() === "open"
  const paused = usePaused()

  useEffect(() => {
    const leaving = new AbortController()
    void waitForServer(leaving.signal).then((reached) => {
      if (reached) setConnected(true)
    })
    return () => leaving.abort()
  }, [])

  useEffect(() => {
    if (connected && ghostSettled && curtainOpen && !paused) beginCountdown(false)
  }, [connected, ghostSettled, curtainOpen, paused])

  useEffect(() => {
    if (!curtainOpen) return
    const noticing = window.setTimeout(() => setWait("noticed"), NOTICED_AFTER)
    const offering = window.setTimeout(() => setWait("long"), OFFLINE_OFFERED_AFTER)
    return () => {
      window.clearTimeout(noticing)
      window.clearTimeout(offering)
    }
  }, [curtainOpen])

  if (!curtainOpen || paused || wait === "short") return null
  return wait === "long" ? <OfflineOffer /> : <ConnectingNote />
}

function ConnectingNote() {
  return (
    <div className="ui trial-middle" role="status">
      <p className="trial-connecting">Connecting…</p>
    </div>
  )
}

function OfflineOffer() {
  const choices = useRef<HTMLDivElement>(null)
  useMenuFocus(choices, {})

  useEffect(() => {
    openPanel()
    return () => {
      if (gameScreen() === "playing") closePanel()
    }
  }, [])

  return (
    <div className="ui trial-middle" role="status">
      <p className="trial-connecting">Connecting…</p>
      <p className="trial-offer">The server is taking long. Offline times are not ranked.</p>
      <div ref={choices} className="trial-offer-choices">
        <CandyButton tone="green" sound="uiConfirm" first onClick={() => beginCountdown(true)}>
          Play offline
        </CandyButton>
        <CandyButton sound="uiBack" onClick={leaveToTitle}>
          Title Screen
        </CandyButton>
      </div>
    </div>
  )
}

function Countdown() {
  const counting = useAttempt().phase === "countdown"
  const curtainOpen = useCurtain() === "open"
  const paused = usePaused()
  const [shown, setShown] = useState<string | null>(null)

  useEffect(() => {
    if (!counting || !curtainOpen || paused) return
    const timers = COUNTS.map(({ text, at, sound }) =>
      window.setTimeout(() => {
        setShown(text)
        playSound(sound, { forInterface: true })
        if (text === LAST_COUNT) startClock()
      }, at),
    )
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer))
      setShown((text) => (text === LAST_COUNT ? text : null))
    }
  }, [counting, curtainOpen, paused])

  useEffect(() => {
    if (shown !== LAST_COUNT) return
    const hiding = window.setTimeout(() => setShown(null), LAST_COUNT_STAYS)
    return () => window.clearTimeout(hiding)
  }, [shown])

  if (!shown) return null

  return (
    <div className="ui trial-middle" role="status">
      <p key={shown} className="trial-count" data-go={shown === LAST_COUNT}>
        {shown}
      </p>
    </div>
  )
}
