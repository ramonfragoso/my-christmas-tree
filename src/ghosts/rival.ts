import { valueStore } from "@/events/valueStore"
import { type GhostAnswer, TRIALS_PATH } from "@/timeTrial/trialRequests"
import type { WornAppearance } from "@/wardrobe/parseAppearance"
import { fromBase64 } from "./base64"
import { readTrail, type Trail } from "./trail"

export type Rival = { attempt: string; name: string }

export type LoadedRival = Rival & { appearance: WornAppearance; trail: Trail }

const LONGEST_DOWNLOAD = 20_000

const rivalStore = valueStore<Rival | null>(null)

const loadedStore = valueStore<LoadedRival | null>(null)

const settledStore = valueStore(true)

export const useRival = rivalStore.use

export const useLoadedRival = loadedStore.use

export const isRivalSettled = settledStore.get

export const useRivalSettled = settledStore.use

export function rivalIsSettled() {
  settledStore.set(true)
}

export function chooseRival(rival: Rival | null) {
  if (rival && loadedStore.get()?.attempt === rival.attempt) {
    rivalStore.set(rival)
    return
  }
  rivalStore.set(rival)
  loadedStore.set(null)
  settledStore.set(rival === null)
  if (rival) void load(rival)
}

async function load(rival: Rival) {
  const ghost = await download(rival.attempt)
  if (rivalStore.get() !== rival) return
  const trail = ghost && readTrail(fromBase64(ghost.trail))
  if (ghost && trail) loadedStore.set({ ...rival, appearance: ghost.appearance, trail })
  else settledStore.set(true)
}

async function download(attempt: string) {
  try {
    const signal = AbortSignal.timeout(LONGEST_DOWNLOAD)
    const response = await fetch(`${TRIALS_PATH}/ghost/${attempt}`, { signal })
    return response.ok ? ((await response.json()) as GhostAnswer) : null
  } catch {
    return null
  }
}
