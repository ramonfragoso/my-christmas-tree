import { valueStore } from "@/events/valueStore"
import { toBase64 } from "@/ghosts/base64"
import { trailRecorder } from "@/ghosts/trailRecorder"
import { shownSkinColor } from "@/skin/sharedSkin"
import { appearance } from "@/wardrobe/appearance"
import {
  type Attempt,
  attempt,
  attemptFinished,
  attemptStarted,
  goOffline,
  starReached,
} from "./attempt"
import { mostUsedDevice } from "./attemptDevice"
import { openLine, postBeforeLeaving, succeeded, type TrialLine } from "./trialLine"
import { trialPlayer } from "./trialPlayer"
import type { FinishAnswer, FinishRequest, Standing } from "./trialRequests"

export type AttemptResult =
  | { state: "checking" }
  | { state: "offline" }
  | { state: "refused" }
  | { state: "verified"; standing: Standing | null }

const LATEST_START = 10_000

const resultStore = valueStore<AttemptResult | null>(null)

const reporting = { line: null as TrialLine | null }

export const useAttemptResult = resultStore.use

export const setAttemptResult = resultStore.set

export function reportAttempts(courseVersion: string) {
  const stops = [
    attemptStarted.listen((started) => void reportStart(started, courseVersion)),
    starReached.listen(({ star, attempt: { id } }) => {
      void reporting.line?.send("star", { attempt: id, player: trialPlayer(), star })
    }),
    attemptFinished.listen((finished) => void reportFinish(finished)),
  ]
  return () => stops.forEach((stop) => stop())
}

export function dropAttempt() {
  const { phase, id } = attempt()
  const reported = reporting.line !== null
  reporting.line?.close()
  reporting.line = null
  resultStore.set(null)
  if (phase === "running" && reported) {
    postBeforeLeaving("abandon", { attempt: id, player: trialPlayer() })
  }
}

async function reportStart({ id, offline, startedAt }: Attempt, courseVersion: string) {
  if (offline) return
  const line = openLine()
  reporting.line = line
  const slow = window.setTimeout(() => goOffline(id), LATEST_START)
  const answer = await line.send("begin", { attempt: id, player: trialPlayer(), courseVersion })
  window.clearTimeout(slow)
  if (!succeeded(answer) || Date.now() - startedAt > LATEST_START) goOffline(id)
}

async function reportFinish(finished: Attempt) {
  const { line } = reporting
  if (!line || finished.offline) {
    resultStore.set({ state: "offline" })
    return
  }
  resultStore.set({ state: "checking" })
  const answer = await line.send("finish", finishOf(finished))
  if (attempt().id !== finished.id || answer === null) return
  if (!succeeded(answer)) {
    resultStore.set({ state: "refused" })
    return
  }
  const { verified, standing } = answer.body as FinishAnswer
  resultStore.set(verified ? { state: "verified", standing } : { state: "refused" })
}

function finishOf({ id, timeMs, splits }: Attempt): FinishRequest {
  return {
    attempt: id,
    player: trialPlayer(),
    timeMs,
    splits,
    device: mostUsedDevice(),
    appearance: { ...appearance(), skinColor: shownSkinColor() },
    trail: toBase64(trailRecorder.bytes()),
  }
}
