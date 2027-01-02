import type { TrialDevice } from "@/leaderboard/devices"
import type { WornAppearance } from "@/wardrobe/parseAppearance"
import type { Splits } from "./attempt"

export const TRIALS_PATH = "/api/trials"

export type BeginRequest = { attempt: string; player: string; courseVersion: string }

export type AbandonRequest = { attempt: string; player: string }

export type StarRequest = { attempt: string; player: string; star: string }

export type FinishRequest = {
  attempt: string
  player: string
  timeMs: number
  splits: Splits
  device: TrialDevice
  appearance: WornAppearance
  trail: string
}

export type SaveRequest = { attempt: string; player: string; name: string }

export type StandingRequest = { player: string }

export type LeaderboardEntry = {
  attempt: string
  name: string
  timeMs: number
  device: TrialDevice
}

export type Standing = LeaderboardEntry & { rank: number }

export type FinishAnswer = { verified: boolean; standing: Standing | null }

export type StandingAnswer = { standing: Standing | null }

export type LeaderboardAnswer = { entries: LeaderboardEntry[]; total: number }

export type GhostAnswer = { name: string; appearance: WornAppearance; trail: string }
