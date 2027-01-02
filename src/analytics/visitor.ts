import { timedUuid } from "./uuid"

const VISITOR_ONCE_KEPT_AS = "visitor"

const SESSION_ONCE_KEPT_AS = "session"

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
  if (!memory.visitor) forgetKeptIds()
  memory.visitor ??= timedUuid()
  return memory.visitor
}

export function sessionId() {
  const now = Date.now()
  if (!memory.session || hasEnded(memory.session, now)) {
    memory.session = { id: timedUuid(now - CLOCK_ERROR_ALLOWED), startedAt: now, lastAt: now }
  }
  memory.session.lastAt = now
  return memory.session.id
}

function hasEnded({ startedAt, lastAt }: Session, now: number) {
  return now - lastAt > IDLE_ENDS_SESSION || now - startedAt > LONGEST_SESSION
}

function forgetKeptIds() {
  try {
    localStorage.removeItem(VISITOR_ONCE_KEPT_AS)
    sessionStorage.removeItem(SESSION_ONCE_KEPT_AS)
  } catch {
    return
  }
}
