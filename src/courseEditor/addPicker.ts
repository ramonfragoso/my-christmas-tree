import type { PieceShape, Prop } from "@/courses/course"
import { valueStore } from "@/events/valueStore"
import { PROP_NAMES, type PropKind, type Wrap, WRAP_NAMES, WRAPS } from "@/props/propKinds"
import { addPiece } from "./pieceEditing"
import { addProp } from "./propEditing"

export type AddChoice = {
  id: string
  name: string
  shape?: PieceShape
  kind?: PropKind
  wrap?: Wrap
}

const PIECE_CHOICES: AddChoice[] = [
  { id: "box", name: "Box", shape: "box" },
  { id: "ramp", name: "Ramp", shape: "ramp" },
  { id: "cylinder", name: "Cylinder", shape: "cylinder" },
]

const PLAIN_PROPS: PropKind[] = [
  "wood-crate",
  "metal-crate",
  "plank",
  "platform",
  "corner-platform",
  "candy-cane",
  "target",
  "plunger-machine",
  "wardrobe",
  "checkpoint",
]

export const ADD_CHOICES: readonly AddChoice[] = [
  ...PIECE_CHOICES,
  ...PLAIN_PROPS.map((kind) => ({ id: kind, name: PROP_NAMES[kind], kind })),
  ...WRAPS.map((wrap) => ({
    id: `gift-box-${wrap}`,
    name: `${PROP_NAMES["gift-box"]} ${WRAP_NAMES[wrap]}`,
    kind: "gift-box" as const,
    wrap,
  })),
  { id: "plunger", name: PROP_NAMES.plunger, kind: "plunger" },
]

export const ADD_PICKER_COLUMNS = 5

const openStore = valueStore(false)

export const useAddPickerOpen = openStore.use

export const addPickerOpen = openStore.get

export function openAddPicker() {
  openStore.set(true)
}

export function closeAddPicker() {
  openStore.set(false)
}

export function toggleAddPicker() {
  openStore.set(!openStore.get())
}

export function addChoice(choice: AddChoice) {
  closeAddPicker()
  if (choice.shape) addPiece(choice.shape)
  else if (choice.kind) addProp(choice.kind, choice.wrap)
}

export function choiceProp({ kind, wrap }: AddChoice): Prop | null {
  if (!kind) return null
  return {
    kind,
    position: [0, 0, 0],
    rotation: [0, 0, 0],
    scale: 1,
    ...(wrap && { wrap }),
  }
}
