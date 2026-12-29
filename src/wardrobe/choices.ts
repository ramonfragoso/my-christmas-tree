import { EXPRESSION_NAMES } from "@/animeFace/faceExpressions"
import { SKIN_PRESETS } from "@/skin/skinSettings"

export const HAIRSTYLES = [
  { id: "santa_hat", name: "Christmas Hat", keepsColor: true },
  { id: "buns", name: "Buns" },
  { id: "braided_bun", name: "Braided Bun" },
  { id: "long_braid", name: "Long Braid", seenFromBehind: true },
  { id: "chanel", name: "Chanel Bob" },
  { id: "curly_braids", name: "Curly Braids" },
  { id: "cornrows_short", name: "Short Cornrows", seenFromBehind: true },
  { id: "cornrows_long", name: "Long Cornrows", seenFromBehind: true },
  { id: "black_power", name: "Black Power" },
  { id: "low_cut", name: "Low Cut" },
  { id: "pompadour", name: "Pompadour" },
  { id: "surfer", name: "Surfer" },
  { id: "spiked", name: "Spiked" },
  { id: "spiked_mohawk", name: "Spiked Mohawk" },
  { id: "straight_mohawk", name: "Straight Mohawk" },
  { id: "balding", name: "Balding", seenFromBehind: true },
  { id: "bald", name: "Bald", bare: true },
] as const satisfies readonly WardrobeChoice[]

export const OUTFITS = [
  { id: "santa", name: "Christmas" },
  { id: "ninja", name: "Ninja" },
  { id: "santa_helper", name: "Santa's Helper" },
  { id: "tank_top", name: "Tank Top" },
  { id: "overalls", name: "Overalls" },
] as const satisfies readonly WardrobeChoice[]

export const SHOES = [
  { id: "running", name: "Running Shoes" },
] as const satisfies readonly WardrobeChoice[]

export const EXPRESSION_CHOICES = EXPRESSION_NAMES.map((name) => ({ id: name, name }))

export type WardrobeChoice = {
  id: string
  name: string
  keepsColor?: boolean
  bare?: boolean
  seenFromBehind?: boolean
}

export type Hairstyle = (typeof HAIRSTYLES)[number]["id"]

export type Outfit = (typeof OUTFITS)[number]["id"]

export type Shoes = (typeof SHOES)[number]["id"]

export type NamedColor = { name: string; hex: string }

export const NATURAL_HAIR_COLORS: readonly NamedColor[] = [
  { name: "Black", hex: "#17120f" },
  { name: "Dark Brown", hex: "#3a2417" },
  { name: "Brown", hex: "#5f3b22" },
  { name: "Chestnut", hex: "#7a4325" },
  { name: "Auburn", hex: "#8a3a1f" },
  { name: "Ginger", hex: "#c0602a" },
  { name: "Dark Blond", hex: "#a37a48" },
  { name: "Blond", hex: "#d8b06a" },
  { name: "Platinum", hex: "#ece0c4" },
  { name: "Grey", hex: "#9a9a9c" },
]

export const BOLD_HAIR_COLORS: readonly NamedColor[] = [
  { name: "Violet", hex: "#5b4a68" },
  { name: "Red", hex: "#c81e2c" },
  { name: "Orange", hex: "#f07818" },
  { name: "Yellow", hex: "#f5d21f" },
  { name: "Lime", hex: "#7ed321" },
  { name: "Green", hex: "#12924c" },
  { name: "Turquoise", hex: "#1fc4c0" },
  { name: "Blue", hex: "#2563eb" },
  { name: "Purple", hex: "#8b35e0" },
  { name: "Pink", hex: "#f765a8" },
]

export const SKIN_COLORS: readonly NamedColor[] = Object.entries(SKIN_PRESETS).map(
  ([name, hex]) => ({ name, hex }),
)

export function colorlessHairNote(hair: Hairstyle) {
  const style: WardrobeChoice | undefined = HAIRSTYLES.find(({ id }) => id === hair)
  if (style?.keepsColor) return `The ${style.name} keeps its own colors.`
  return style?.bare ? "No hair to color." : null
}
