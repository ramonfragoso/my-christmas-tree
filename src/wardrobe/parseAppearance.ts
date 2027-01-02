import type { Appearance } from "./appearance"
import { EXPRESSION_CHOICES, HAIRSTYLES, OUTFITS, SHOES, type WardrobeChoice } from "./choices"

export type WornAppearance = Appearance & { skinColor: string }

const HEX_COLOR = /^#[0-9a-f]{6}$/i

export function parseWornAppearance(value: unknown): WornAppearance | null {
  if (typeof value !== "object" || value === null) return null
  const worn = value as Record<string, unknown>
  const hair = idAmong(HAIRSTYLES, worn.hair)
  const expression = idAmong(EXPRESSION_CHOICES, worn.expression)
  const outfit = idAmong(OUTFITS, worn.outfit)
  const shoes = idAmong(SHOES, worn.shoes)
  if (!hair || !expression || !outfit || !shoes) return null
  if (!isHexColor(worn.hairColor) || !isHexColor(worn.skinColor)) return null
  return {
    hair,
    expression,
    outfit,
    shoes,
    hairColor: worn.hairColor,
    skinColor: worn.skinColor,
  }
}

export function isHexColor(value: unknown): value is string {
  return typeof value === "string" && HEX_COLOR.test(value)
}

export function idAmong<Choice extends WardrobeChoice>(
  choices: readonly Choice[],
  id: unknown,
): Choice["id"] | undefined {
  return choices.find((choice) => choice.id === id)?.id
}
