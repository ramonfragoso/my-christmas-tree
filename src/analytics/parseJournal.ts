import {
  JOURNAL_EVENTS,
  type JournalEntry,
  type JournalEvent,
  type JournalPage,
  type JournalProperties,
  type JournalValue,
  MOST_ENTRIES,
} from "./journalEntries"

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/

const MOST_PROPERTIES = 60

const LONGEST_NAME = 40

const LONGEST_TEXT = 500

const DAY_MILLISECONDS = 24 * 60 * 60 * 1000

export function parseJournal(value: unknown): JournalPage | null {
  if (!isRecord(value) || !isUuid(value.visitor) || !Array.isArray(value.entries)) return null
  if (value.entries.length > MOST_ENTRIES) return null
  const entries = value.entries.map(parseEntry).filter((entry) => entry !== null)
  return { visitor: value.visitor, entries }
}

function parseEntry(value: unknown): JournalEntry | null {
  if (!isRecord(value) || !isUuid(value.id) || !isUuid(value.session)) return null
  const { id, session, event, millisecondsAgo, properties } = value
  if (!JOURNAL_EVENTS.includes(event as JournalEvent) || !isRecord(properties)) return null
  if (typeof millisecondsAgo !== "number") return null
  if (millisecondsAgo < 0 || millisecondsAgo > DAY_MILLISECONDS) return null
  return {
    id,
    session,
    millisecondsAgo,
    event: event as JournalEvent,
    properties: parseProperties(properties),
  }
}

function parseProperties(properties: Record<string, unknown>): JournalProperties {
  const kept = Object.entries(properties).filter(
    (entry): entry is [string, JournalValue] =>
      entry[0].length <= LONGEST_NAME && isValue(entry[1]),
  )
  return Object.fromEntries(kept.slice(0, MOST_PROPERTIES))
}

function isValue(value: unknown): value is JournalValue {
  if (value === null || typeof value === "boolean") return true
  if (typeof value === "number") return Number.isFinite(value)
  return typeof value === "string" && value.length <= LONGEST_TEXT
}

function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID.test(value)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}
