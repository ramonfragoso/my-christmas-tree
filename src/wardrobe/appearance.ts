import { type ExpressionName, STARTING_EXPRESSION } from "@/animeFace/faceExpressions"
import { valueStore } from "@/events/valueStore"
import {
  EXPRESSION_CHOICES,
  HAIRSTYLES,
  type Hairstyle,
  type Outfit,
  OUTFITS,
  SHOES,
  type Shoes,
  type WardrobeChoice,
} from "./choices"

export type Appearance = {
  hair: Hairstyle
  hairColor: string
  expression: ExpressionName
  outfit: Outfit
  shoes: Shoes
  skinColor: string | null
}

const KEPT_AS = "appearance"

const HEX_COLOR = /^#[0-9a-f]{6}$/i

const DEFAULT_APPEARANCE: Appearance = {
  hair: "santa_hat",
  hairColor: "#5b4a68",
  expression: STARTING_EXPRESSION,
  outfit: "santa",
  shoes: "running",
  skinColor: null,
}

const store = valueStore<Appearance>(DEFAULT_APPEARANCE)

const memory = { recalled: false }

export const appearance = store.get

export const useAppearance = store.use

export const listenToAppearance = store.listen

export function changeAppearance(change: Partial<Appearance>) {
  store.set({ ...store.get(), ...change })
  keep(store.get())
}

export function recallAppearance() {
  if (memory.recalled) return
  memory.recalled = true
  store.set(readKept())
}

export function isHexColor(value: unknown): value is string {
  return typeof value === "string" && HEX_COLOR.test(value)
}

function keep(worn: Appearance) {
  try {
    localStorage.setItem(KEPT_AS, JSON.stringify(worn))
  } catch {
    memory.recalled = true
  }
}

function readKept(): Appearance {
  try {
    const kept = JSON.parse(localStorage.getItem(KEPT_AS) ?? "{}") as Partial<Appearance>
    return {
      hair: idAmong(HAIRSTYLES, kept.hair) ?? DEFAULT_APPEARANCE.hair,
      hairColor: isHexColor(kept.hairColor) ? kept.hairColor : DEFAULT_APPEARANCE.hairColor,
      expression: idAmong(EXPRESSION_CHOICES, kept.expression) ?? DEFAULT_APPEARANCE.expression,
      outfit: idAmong(OUTFITS, kept.outfit) ?? DEFAULT_APPEARANCE.outfit,
      shoes: idAmong(SHOES, kept.shoes) ?? DEFAULT_APPEARANCE.shoes,
      skinColor: isHexColor(kept.skinColor) ? kept.skinColor : DEFAULT_APPEARANCE.skinColor,
    }
  } catch {
    return DEFAULT_APPEARANCE
  }
}

function idAmong<Choice extends WardrobeChoice>(
  choices: readonly Choice[],
  id: unknown,
): Choice["id"] | undefined {
  return choices.find((choice) => choice.id === id)?.id
}
