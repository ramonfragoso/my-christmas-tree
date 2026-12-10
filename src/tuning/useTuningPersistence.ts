import { button, levaStore, monitor, useControls } from "leva"
import { useEffect, useRef, type RefObject } from "react"
import { fetchSavedTuning, writeSavedTuning, type SavedTuning } from "./savedTuning"
import { changedSinceSynced, markSynced, panelTuning, watchLoadedTuning } from "./syncedTuning"
import { isLeftUnsaved } from "./unsavedTuning"
import { sameKind } from "./useTuningControls"

const NOT_SAVED_FROM_PANEL = false

const UNSAVED_FOLDER = "Testing"

export function useTuningPersistence() {
  const status = useRef("Values load from public/tuning.json")

  useEffect(() => watchLoadedTuning(), [])

  useControls("Tuning", {
    Save: button(() => void save(status)),
    "Revert to saved": button(() => void revert(status)),
    status: monitor(status),
  })
}

async function save(status: RefObject<string>) {
  status.current = "Saving…"
  try {
    const changed = changedSinceSynced(savableTuning())
    const saved = await fetchSavedTuning()
    await writeSavedTuning({ ...saved, ...changed })
    markSynced(changed)
    status.current = `Saved ${changeCount(changed)} at ${new Date().toLocaleTimeString()}`
  } catch (error) {
    status.current = `Save failed: ${errorMessage(error)}`
  }
}

async function revert(status: RefObject<string>) {
  try {
    const saved = await fetchSavedTuning()
    const reverted: SavedTuning = {}
    for (const [path, value] of Object.entries(saved)) {
      const input = levaStore.getInput(path)
      if (input && sameKind(input.value, value)) {
        levaStore.setValueAtPath(path, value, NOT_SAVED_FROM_PANEL)
        reverted[path] = value
      }
    }
    markSynced(reverted)
    status.current = `Reverted at ${new Date().toLocaleTimeString()}`
  } catch (error) {
    status.current = `Revert failed: ${errorMessage(error)}`
  }
}

function savableTuning(): SavedTuning {
  const values = Object.entries(panelTuning()).filter(
    ([path]) => !path.split(".").includes(UNSAVED_FOLDER) && !isLeftUnsaved(path),
  )
  return Object.fromEntries(values)
}

function changeCount(changed: SavedTuning) {
  const count = Object.keys(changed).length
  return count === 1 ? "1 change" : `${count} changes`
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : String(error)
}
