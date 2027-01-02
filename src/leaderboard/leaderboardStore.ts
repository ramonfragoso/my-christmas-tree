import { valueStore } from "@/events/valueStore"
import { post, succeeded } from "@/timeTrial/trialLine"
import { knownTrialPlayer } from "@/timeTrial/trialPlayer"
import {
  type LeaderboardAnswer,
  type Standing,
  type StandingAnswer,
  TRIALS_PATH,
} from "@/timeTrial/trialRequests"

export type LeaderboardView =
  | { state: "loading" }
  | { state: "failed" }
  | { state: "shown"; board: LeaderboardAnswer; mine: Standing | null }

const LONGEST_DOWNLOAD = 12_000

const TRIES = 3

const store = valueStore<LeaderboardView>({ state: "loading" })

const memory = { lastSaved: "" }

export const useLeaderboard = store.use

export function noteSavedEntry(attempt: string) {
  memory.lastSaved = attempt
}

export async function loadLeaderboard() {
  if (store.get().state !== "shown") store.set({ state: "loading" })
  const [board, mine] = await Promise.all([downloadBoard(), readMine()])
  store.set(board ? { state: "shown", board, mine } : { state: "failed" })
}

async function downloadBoard() {
  const fresh = memory.lastSaved ? `?after=${memory.lastSaved}` : ""
  for (let tries = 0; tries < TRIES; tries++) {
    try {
      const signal = AbortSignal.timeout(LONGEST_DOWNLOAD)
      const response = await fetch(`${TRIALS_PATH}/leaderboard${fresh}`, { signal })
      if (response.ok) return (await response.json()) as LeaderboardAnswer
    } catch {
      continue
    }
  }
  return null
}

async function readMine() {
  const player = knownTrialPlayer()
  if (!player) return null
  const answer = await post("standing", { player })
  return succeeded(answer) ? (answer.body as StandingAnswer).standing : null
}
