import { valueStore } from "@/events/valueStore"

const KEPT_AS = "collectedStars"

const ID_LENGTH = 8

const NONE: ReadonlySet<string> = new Set()

const store = valueStore<ReadonlySet<string>>(NONE)

const memory = {
  recalled: false,
  forThisPlayOnly: false,
  setAside: null as ReadonlySet<string> | null,
}

export const collectedStars = store.get

export const useCollectedStars = store.use

export function newStarId() {
  return crypto.randomUUID().replaceAll("-", "").slice(0, ID_LENGTH)
}

export function collectStar(id: string) {
  store.set(new Set([...store.get(), id]))
  keep()
}

export function resetCollectedStars() {
  store.set(NONE)
  keep()
}

export function collectForThisPlayOnly() {
  memory.forThisPlayOnly = true
  store.set(NONE)
}

export function setStarsAside() {
  recallCollectedStars()
  memory.setAside ??= store.get()
  store.set(NONE)
}

export function bringStarsBack() {
  if (!memory.setAside) return
  store.set(memory.setAside)
  memory.setAside = null
}

export function recallCollectedStars() {
  if (memory.recalled || memory.forThisPlayOnly) return
  memory.recalled = true
  store.set(readKept())
}

function keep() {
  if (memory.forThisPlayOnly || memory.setAside) return
  try {
    localStorage.setItem(KEPT_AS, JSON.stringify([...store.get()]))
  } catch {
    memory.recalled = true
  }
}

function readKept(): ReadonlySet<string> {
  try {
    const kept: unknown = JSON.parse(localStorage.getItem(KEPT_AS) ?? "[]")
    return Array.isArray(kept) ? new Set(kept.filter((id) => typeof id === "string")) : NONE
  } catch {
    return NONE
  }
}
