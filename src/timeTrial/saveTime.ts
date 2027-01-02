import { noteSavedEntry } from "@/leaderboard/leaderboardStore"
import { setAttemptResult } from "./attemptReports"
import { post, succeeded } from "./trialLine"
import { keepName, trialPlayer } from "./trialPlayer"
import type { StandingAnswer } from "./trialRequests"

export type Saving = "saved" | "refused" | "failed"

const NAME_REFUSED = 422

const TRIES = 3

const BETWEEN_TRIES = 700

export async function saveTime(attempt: string, name: string): Promise<Saving> {
  for (let tries = 0; tries < TRIES; tries++) {
    const answer = await post("save", { attempt, player: trialPlayer(), name })
    if (answer?.status === NAME_REFUSED) return "refused"
    if (succeeded(answer)) {
      keepName(name)
      noteSavedEntry(attempt)
      const { standing } = answer.body as StandingAnswer
      setAttemptResult({ state: "verified", standing })
      return "saved"
    }
    await new Promise((resolve) => window.setTimeout(resolve, BETWEEN_TRIES))
  }
  return "failed"
}
