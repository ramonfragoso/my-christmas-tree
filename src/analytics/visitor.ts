import { timedUuid } from "./uuid"

const VISITOR_KEPT_AS = "visitor"

const SESSION_KEPT_AS = "session"

const MINUTE = 60_000

const IDLE_ENDS_SESSION = 30 * MINUTE

const CLOCK_ERROR_ALLOWED = 10 * MINUTE

const LONGEST_SESSION = 23 * 60 * MINUTE

type Session = { id: string; startedAt: number; lastAt: number }

const memory: { visitor: string | null; session: Session | null } = {
  visitor: null,
  session: null,
}

export function visitorId() {
  memory.visitor ??= recall(() => localStorage, VISITOR_KEPT_AS) ?? timedUuid()
  keep(() => localStorage, VISITOR_KEPT_AS, memory.visitor)
  return memory.visitor
}

export function sessionId() {
  const now = Date.now()
  memory.session ??= parseSession(recall(() => sessionStorage, SESSION_KEPT_AS))
  if (!memory.session || hasEnded(memory.session, now)) {
    memory.session = { id: timedUuid(now - CLOCK_ERROR_ALLOWED), startedAt: now, lastAt: now }
  }
  memory.session.lastAt = now
  keep(() => sessionStorage, SESSION_KEPT_AS, JSON.stringify(memory.session))
  return memory.session.id
}

function hasEnded({ startedAt, lastAt }: Session, now: number) {
  return now - lastAt > IDLE_ENDS_SESSION || now - startedAt > LONGEST_SESSION
}

function parseSession(kept: string | null): Session | null {
  try {
    return kept ? (JSON.parse(kept) as Session) : null
  } catch {
    return null
  }
}

function recall(storage: () => Storage, key: string) {
  try {
    return storage().getItem(key)
  } catch {
    return null
  }
}

function keep(storage: () => Storage, key: string, value: string) {
  try {
    storage().setItem(key, value)
  } catch {
    return
  }
}
