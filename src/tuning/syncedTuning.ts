import { levaStore } from "leva"
import type { SavedTuning } from "./savedTuning"

const syncedValues = new Map<string, string>()

export function watchLoadedTuning() {
  rememberNewInputs()
  return levaStore.useStore.subscribe(rememberNewInputs)
}

export function panelTuning(): SavedTuning {
  const values = Object.entries(levaStore.getData())
    .filter(([, item]) => "value" in item)
    .map(([path, item]) => [path, (item as { value: unknown }).value])
  return Object.fromEntries(values)
}

export function changedSinceSynced(tuning: SavedTuning): SavedTuning {
  const changed = Object.entries(tuning).filter(
    ([path, value]) => syncedValues.get(path) !== serialized(value),
  )
  return Object.fromEntries(changed)
}

export function markSynced(tuning: SavedTuning) {
  for (const [path, value] of Object.entries(tuning)) syncedValues.set(path, serialized(value))
}

function rememberNewInputs() {
  for (const [path, value] of Object.entries(panelTuning())) {
    if (!syncedValues.has(path)) syncedValues.set(path, serialized(value))
  }
}

function serialized(value: unknown) {
  return JSON.stringify(value)
}
