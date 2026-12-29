export type StagePoint = { x: number; y: number }

const STAGE_TURNED = "(pointer: coarse) and (orientation: portrait)"

export function isStageTurned() {
  return window.matchMedia(STAGE_TURNED).matches
}

export function pointOnStage(event: { clientX: number; clientY: number }): StagePoint {
  if (!isStageTurned()) return { x: event.clientX, y: event.clientY }
  return { x: event.clientY, y: window.innerWidth - event.clientX }
}

export function stageSize() {
  const { innerWidth, innerHeight } = window
  return isStageTurned()
    ? { width: innerHeight, height: innerWidth }
    : { width: innerWidth, height: innerHeight }
}

export function onStageTurn(turned: () => void) {
  const query = window.matchMedia(STAGE_TURNED)
  query.addEventListener("change", turned)
  return () => query.removeEventListener("change", turned)
}
