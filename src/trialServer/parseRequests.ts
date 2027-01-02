import { isTrialDevice } from "@/leaderboard/devices"
import type {
  AbandonRequest,
  BeginRequest,
  FinishRequest,
  SaveRequest,
  StandingRequest,
  StarRequest,
} from "@/timeTrial/trialRequests"
import { parseWornAppearance } from "@/wardrobe/parseAppearance"

type Fields = Record<string, unknown>

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/

const VERSION = /^[0-9a-f]{16}$/

const LONGEST_STAR_ID = 40

const MOST_STARS = 100

const LONGEST_NAME_SENT = 80

export function isAttemptId(value: unknown): value is string {
  return typeof value === "string" && UUID.test(value)
}

export function parseBegin(value: unknown): BeginRequest | null {
  const sent = ownAttempt(value)
  if (!sent || typeof sent.courseVersion !== "string" || !VERSION.test(sent.courseVersion)) {
    return null
  }
  return { attempt: sent.attempt, player: sent.player, courseVersion: sent.courseVersion }
}

export function parseAbandon(value: unknown): AbandonRequest | null {
  const sent = ownAttempt(value)
  return sent && { attempt: sent.attempt, player: sent.player }
}

export function parseStar(value: unknown): StarRequest | null {
  const sent = ownAttempt(value)
  if (!sent || typeof sent.star !== "string" || sent.star.length > LONGEST_STAR_ID) return null
  return { attempt: sent.attempt, player: sent.player, star: sent.star }
}

export function parseFinish(value: unknown): FinishRequest | null {
  const sent = ownAttempt(value)
  if (!sent) return null
  const { timeMs, device, trail } = sent
  const splits = parseSplits(sent.splits)
  const appearance = parseWornAppearance(sent.appearance)
  if (!isWholeTime(timeMs) || !isTrialDevice(device) || typeof trail !== "string") return null
  if (!splits || !appearance) return null
  return {
    attempt: sent.attempt,
    player: sent.player,
    timeMs,
    splits,
    device,
    appearance,
    trail,
  }
}

export function parseSave(value: unknown): SaveRequest | null {
  const sent = ownAttempt(value)
  if (!sent || typeof sent.name !== "string" || sent.name.length > LONGEST_NAME_SENT) return null
  return { attempt: sent.attempt, player: sent.player, name: sent.name }
}

export function parseStanding(value: unknown): StandingRequest | null {
  return isFields(value) && isAttemptId(value.player) ? { player: value.player } : null
}

function parseSplits(value: unknown) {
  if (!isFields(value)) return null
  const entries = Object.entries(value)
  if (entries.length > MOST_STARS) return null
  const whole = entries.filter((entry): entry is [string, number] => isWholeTime(entry[1]))
  return whole.length === entries.length ? Object.fromEntries(whole) : null
}

function isWholeTime(value: unknown): value is number {
  return Number.isSafeInteger(value) && (value as number) >= 0 && (value as number) < 2 ** 31
}

function ownAttempt(value: unknown) {
  if (!isFields(value) || !isAttemptId(value.attempt) || !isAttemptId(value.player)) return null
  return value as Fields & { attempt: string; player: string }
}

function isFields(value: unknown): value is Fields {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}
