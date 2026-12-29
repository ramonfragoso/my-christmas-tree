import { valueStore } from "@/events/valueStore"

const PRESSES_SETTLE_FOR = 150

const BEFORE_THE_PAGE = { capture: true }

const panel = { closedAt: -Infinity, lockedBefore: null as Element | null }

const openStore = valueStore(false)

export const isPanelOpen = openStore.get

export const usePanelOpen = openStore.use

export function openPanel() {
  openStore.set(true)
  ignoreClickOfThePressThatOpened()
  panel.lockedBefore = document.pointerLockElement
  if (panel.lockedBefore) document.exitPointerLock()
}

export function closePanel() {
  openStore.set(false)
  heedClicks()
  panel.closedAt = performance.now()
  panel.lockedBefore?.requestPointerLock().catch(ignoreRefusedLock)
  panel.lockedBefore = null
}

export function panelHoldsInput() {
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

function swallow(event: Event) {
  event.stopPropagation()
  event.preventDefault()
}

function ignoreRefusedLock() {}
