import { eventChannel } from "@/events/eventChannel"
import { valueStore } from "@/events/valueStore"

export type AttemptPhase = "none" | "connecting" | "countdown" | "ready" | "running" | "finished"

export type Splits = Readonly<Record<string, number>>

export type Attempt = {
  phase: AttemptPhase
  id: string
  offline: boolean
  startedAt: number
  timeMs: number
  splits: Splits
}

export type StarReached = { star: string; attempt: Attempt }

const NO_ATTEMPT: Attempt = {
  phase: "none",
  id: "",
  offline: false,
  startedAt: 0,
  timeMs: 0,
  splits: {},
}

const store = valueStore<Attempt>(NO_ATTEMPT)

export const attempt = store.get

export const useAttempt = store.use

export const attemptStarted = eventChannel<Attempt>()

export const starReached = eventChannel<StarReached>()

export const attemptFinished = eventChannel<Attempt>()

export function prepareAttempt(withCountdown: boolean) {
  store.set({
    ...NO_ATTEMPT,
    phase: withCountdown ? "connecting" : "ready",
    id: crypto.randomUUID(),
  })
}

export function leaveAttempt() {
  store.set(NO_ATTEMPT)
}

export function beginCountdown(offline: boolean) {
  if (store.get().phase === "connecting") change({ phase: "countdown", offline })
}

export function startClock() {
  const { phase } = store.get()
  if (phase !== "countdown" && phase !== "ready") return
  change({ phase: "running", startedAt: Date.now() })
  attemptStarted.emit(store.get())
}

export function reachStar(star: string, starsInCourse: number) {
  const running = store.get()
  if (running.phase !== "running" || star in running.splits) return
  const timeMs = elapsedMs()
  const splits = { ...running.splits, [star]: timeMs }
  const last = Object.keys(splits).length >= starsInCourse
  change(last ? { splits, timeMs, phase: "finished" } : { splits })
  starReached.emit({ star, attempt: store.get() })
  if (last) attemptFinished.emit(store.get())
}

export function goOffline(id: string) {
  if (store.get().id === id) change({ offline: true })
}

export function mayStartOver() {
  const { phase } = store.get()
  return phase === "ready" || phase === "running"
}

export function elapsedMs() {
  const { phase, startedAt, timeMs } = store.get()
  if (phase === "running") return Date.now() - startedAt
  return timeMs
}

export function sinceStartMs() {
  const { startedAt } = store.get()
  return startedAt === 0 ? 0 : Date.now() - startedAt
}

function change(changed: Partial<Attempt>) {
  store.set({ ...store.get(), ...changed })
}
