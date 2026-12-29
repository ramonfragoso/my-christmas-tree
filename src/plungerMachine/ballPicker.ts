import { valueStore } from "@/events/valueStore"
import { closePanel, openPanel } from "@/input/openPanel"
import { BALL_KINDS, type BallKind } from "@/plungers/ballKinds"

type Choose = (ballKind: BallKind) => void

const chooserStore = valueStore<{ choose: Choose } | null>(null)

const highlightedStore = valueStore<BallKind>(BALL_KINDS[0])

const imagesStore = valueStore<Partial<Record<BallKind, string>>>({})

export const useBallPickerOpen = () => chooserStore.use() !== null

export const useHighlightedBall = highlightedStore.use

export const highlightBall = highlightedStore.set

export const useBallImages = imagesStore.use

export const ballImages = imagesStore.get

export const setBallImages = imagesStore.set

export function openBallPicker(choose: Choose) {
  chooserStore.set({ choose })
  openPanel()
}

export function closeBallPicker() {
  if (!chooserStore.get()) return
  chooserStore.set(null)
  closePanel()
}

export function moveHighlight(steps: number) {
  const next = BALL_KINDS.indexOf(highlightedStore.get()) + steps
  highlightedStore.set(BALL_KINDS[Math.min(Math.max(next, 0), BALL_KINDS.length - 1)])
}

export function selectBall() {
  const chooser = chooserStore.get()
  closeBallPicker()
  chooser?.choose(highlightedStore.get())
}
