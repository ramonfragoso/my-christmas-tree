import { valueStore } from "@/events/valueStore"

const PRESSES_SETTLE_FOR = 150

const CLICKED_BY_CODE_OR_KEY = 0

const BEFORE_THE_PAGE = { capture: true }

const panel = {
  closedAt: -Infinity,
  lockedBefore: null as Element | null,
  controlsHeld: false,
}

const openStore = valueStore(false)

export const isPanelOpen = openStore.get

export const usePanelOpen = openStore.use

export function openPanel(lockedBefore = document.pointerLockElement) {
  openStore.set(true)
  ignoreClickOfThePressThatOpened()
  panel.lockedBefore = lockedBefore
  if (document.pointerLockElement) document.exitPointerLock()
}

export function closePanel() {
  openStore.set(false)
  heedClicks()
  panel.closedAt = performance.now()
  panel.lockedBefore?.requestPointerLock().catch(ignoreRefusedLock)
  panel.lockedBefore = null
}

export function holdControls(held: boolean) {
  panel.controlsHeld = held
}

export function panelHoldsInput() {
  return panel.controlsHeld || panelJustUsed()
}

export function panelJustUsed() {
  return isPanelOpen() || performance.now() - panel.closedAt < PRESSES_SETTLE_FOR
}

function ignoreClickOfThePressThatOpened() {
  window.addEventListener("click", swallow, BEFORE_THE_PAGE)
  window.addEventListener("pointerdown", heedClicks, BEFORE_THE_PAGE)
}

function heedClicks() {
  window.removeEventListener("click", swallow, BEFORE_THE_PAGE)
  window.removeEventListener("pointerdown", heedClicks, BEFORE_THE_PAGE)
}

function swallow(event: MouseEvent) {
  if (event.detail === CLICKED_BY_CODE_OR_KEY) return
  event.stopPropagation()
  event.preventDefault()
}

function ignoreRefusedLock() {}
