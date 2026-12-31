import { useStarShowRunning, starShowRunning } from "@/courseStars/starShow"
import { valueStore } from "@/events/valueStore"
import { isPaused, usePaused } from "@/gameFlow/gameFlow"
import { closePanel, isPanelOpen, openPanel, usePanelOpen } from "@/input/openPanel"
import { pausePage, usePausePage } from "@/pause/pausePage"
import { jukeboxPlace, useJukeboxPlace } from "./jukebox"

type OpenedOver = "play" | "pause"

const openStore = valueStore<OpenedOver | null>(null)

export const useJukeboxMenuOpen = () => openStore.use() !== null

export function useJukeboxInReach() {
  const here = useJukeboxPlace() === "here"
  const menuOpen = useJukeboxMenuOpen()
  const panelOpen = usePanelOpen()
  const choosingInPause = usePausePage() === "choices"
  const paused = usePaused()
  const showRunning = useStarShowRunning()
  return here && !showRunning && (menuOpen || !panelOpen || (paused && choosingInPause))
}

export function toggleJukeboxMenu() {
  if (openStore.get() !== null) closeJukeboxMenu()
  else openJukeboxMenu()
}

export function closeJukeboxMenu() {
  const openedOver = openStore.get()
  openStore.set(null)
  if (openedOver === "play") closePanel()
}

export function closeWithPauseMenu() {
  if (openStore.get() === "pause") openStore.set(null)
}

export function canOpenJukeboxMenu() {
  const free = !isPanelOpen() || (isPaused() && pausePage() === "choices")
  return jukeboxPlace() === "here" && !starShowRunning() && free
}

function openJukeboxMenu() {
  if (!canOpenJukeboxMenu()) return
  const paused = isPaused()
  openStore.set(paused ? "pause" : "play")
  if (!paused) openPanel()
}
