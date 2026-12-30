import { valueStore } from "@/events/valueStore"
import { FIRST_STAR, isStarKind, type StarKind } from "./starKinds"

const KEPT_AS = "chosenStar"

const store = valueStore<StarKind>(FIRST_STAR)

const memory = { recalled: false }

export const chosenStar = store.get

export const useChosenStar = store.use

export function chooseStar(kind: StarKind) {
  store.set(kind)
  try {
    localStorage.setItem(KEPT_AS, kind)
  } catch {
    memory.recalled = true
  }
}

export function recallChosenStar() {
  if (memory.recalled) return
  memory.recalled = true
  store.set(readKept())
}

function readKept() {
  try {
    const kept = localStorage.getItem(KEPT_AS)
    return isStarKind(kept) ? kept : FIRST_STAR
  } catch {
    return FIRST_STAR
  }
}
