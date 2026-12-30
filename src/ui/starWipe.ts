import { valueStore } from "@/events/valueStore"
import { playInterfaceSound } from "./interfaceSounds"

export const WIPE_SECONDS = 0.5

const HELD_SHUT_SECONDS = 0.15

const MILLISECONDS = 1000

const shutStore = valueStore(false)

const waiting = { timers: [] as number[] }

export const useStarWipeShut = shutStore.use

export function behindStarWipe(change: () => void, afterwards?: () => void) {
  cancelStarWipe()
  shutStore.set(true)
  playInterfaceSound("uiCurtain", 4)
  after(WIPE_SECONDS, change)
  after(WIPE_SECONDS + HELD_SHUT_SECONDS, () => shutStore.set(false))
  after(WIPE_SECONDS * 2 + HELD_SHUT_SECONDS, () => afterwards?.())
}

export function cancelStarWipe() {
  waiting.timers.forEach((timer) => window.clearTimeout(timer))
  waiting.timers = []
  shutStore.set(false)
}

function after(seconds: number, act: () => void) {
  waiting.timers.push(window.setTimeout(act, seconds * MILLISECONDS))
}
