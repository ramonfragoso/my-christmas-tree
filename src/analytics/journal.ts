import {
  JOURNAL_PATH,
  type JournalEvent,
  type JournalPage,
  type JournalProperties,
  MOST_ENTRIES,
} from "./journalEntries"
import { timedUuid } from "./uuid"
import { sessionId, visitorId } from "./visitor"

type WaitingEntry = {
  id: string
  event: JournalEvent
  session: string
  at: number
  properties: JournalProperties
}

const SENT_EVERY_MILLISECONDS = 5000

const MOST_WAITING = 200

const JSON_TYPE = "application/json"

const waiting: WaitingEntry[] = []

let timer: number | null = null

export function track(event: JournalEvent, properties: JournalProperties = {}) {
  if (waiting.length >= MOST_WAITING) waiting.shift()
  waiting.push({
    id: timedUuid(),
    event,
    session: sessionId(),
    at: Date.now(),
    properties: { ...pageProperties(), ...properties },
  })
  timer ??= window.setTimeout(send, SENT_EVERY_MILLISECONDS)
}

export function sendBeforeLeaving() {
  while (waiting.length > 0) {
    const entries = waiting.splice(0, MOST_ENTRIES)
    const body = new Blob([pageOf(entries)], { type: JSON_TYPE })
    if (!navigator.sendBeacon(JOURNAL_PATH, body)) void post(entries)
  }
}

async function send() {
  timer = null
  const entries = waiting.splice(0, MOST_ENTRIES)
  if (entries.length === 0) return
  if (!(await post(entries))) waiting.unshift(...entries)
  if (waiting.length > 0) timer ??= window.setTimeout(send, SENT_EVERY_MILLISECONDS)
}

async function post(entries: readonly WaitingEntry[]) {
  try {
    const response = await fetch(JOURNAL_PATH, {
      method: "POST",
      headers: { "Content-Type": JSON_TYPE },
      body: pageOf(entries),
      keepalive: true,
    })
    return response.ok || response.status < 500
  } catch {
    return false
  }
}

function pageOf(entries: readonly WaitingEntry[]) {
  const now = Date.now()
  const page: JournalPage = {
    visitor: visitorId(),
    entries: entries.map(({ at, ...entry }) => ({ ...entry, millisecondsAgo: now - at })),
  }
  return JSON.stringify(page)
}

function pageProperties(): JournalProperties {
  const { origin, host, pathname, search } = window.location
  return {
    $current_url: `${origin}${pathname}${search}`,
    $host: host,
    $pathname: pathname,
    $screen_width: window.screen.width,
    $screen_height: window.screen.height,
    $viewport_width: window.innerWidth,
    $viewport_height: window.innerHeight,
  }
}
