import { valueStore } from "@/events/valueStore"
import { closePanel, isPanelOpen, openPanel } from "@/input/openPanel"
import type { StepDirection } from "@/input/padButtons"
import { chooseStar, chosenStar } from "@/stars/chosenStar"
import type { StarKind } from "@/stars/starKinds"

export const STAR_COLUMNS = 2

const RADIANS_PER_PIXEL = 0.012

type StarPanel = { kinds: readonly StarKind[]; anywhere: boolean }

const panelStore = valueStore<StarPanel | null>(null)

const focusStore = valueStore(0)

const imagesStore = valueStore<Partial<Record<StarKind, string>>>({})

export const starPanelTurn = { angle: 0 }

export const starPanelCover = { pixels: 0 }

export const starPanel = panelStore.get

export const useStarPanel = panelStore.use

export const useStarFocus = focusStore.use

export const useStarImages = imagesStore.use

export function addStarImage(kind: StarKind, image: string) {
  imagesStore.set({ ...imagesStore.get(), [kind]: image })
}

export function openStarPanel(kinds: readonly StarKind[], anywhere = false) {
  if (panelStore.get() || isPanelOpen() || kinds.length === 0) return false
  focusStore.set(Math.max(kinds.indexOf(chosenStar()), 0))
  panelStore.set({ kinds, anywhere })
  openPanel()
  return true
}

export function closeStarPanel() {
  if (!panelStore.get()) return
  panelStore.set(null)
  closePanel()
}

export function chooseStarAt(place: number) {
  const kind = panelStore.get()?.kinds[place]
  if (!kind) return
  focusStore.set(place)
  chooseStar(kind)
}

export function chooseFocusedStar() {
  chooseStarAt(focusStore.get())
}

export function moveStarFocus(across: StepDirection, upward: StepDirection) {
  const { kinds } = panelStore.get() ?? { kinds: [] }
  const place = focusStore.get() + across - upward * STAR_COLUMNS
  if (place >= 0 && place < kinds.length) focusStore.set(place)
}

export function turnStarByDrag(pixels: number) {
  starPanelTurn.angle += pixels * RADIANS_PER_PIXEL
}
