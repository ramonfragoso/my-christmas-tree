export const JOURNAL_PATH = "/api/journal"

export const JOURNAL_EVENTS = [
  "$pageview",
  "$pageleave",
  "loading_finished",
  "play_started",
  "play_ended",
  "course_progressed",
  "course_completed",
  "attempt_finished",
  "trigger_fired",
  "player_fell",
  "first_action",
  "performance",
] as const

export type JournalEvent = (typeof JOURNAL_EVENTS)[number]

export type JournalValue = string | number | boolean | null

export type JournalProperties = Record<string, JournalValue>

export type JournalEntry = {
  id: string
  event: JournalEvent
  session: string
  millisecondsAgo: number
  properties: JournalProperties
}

export type JournalPage = { visitor: string; entries: JournalEntry[] }

export const MOST_ENTRIES = 50
