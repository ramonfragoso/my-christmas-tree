import { valueStore } from "@/events/valueStore"
import { closePanel, openPanel } from "@/input/openPanel"
import type { StepDirection } from "@/input/padButtons"
import { appearance, type Appearance, changeAppearance } from "./appearance"
import {
  BOLD_HAIR_COLORS,
  colorlessHairNote,
  EXPRESSION_CHOICES,
  HAIRSTYLES,
  type NamedColor,
  NATURAL_HAIR_COLORS,
  OUTFITS,
  SHOES,
  SKIN_COLORS,
  type WardrobeChoice,
} from "./choices"
import type { ChoiceKind } from "./PlayerClothes"
import { shiftColor } from "./hsv"

export const WARDROBE_TABS = [
  { id: "hair", name: "Hair" },
  { id: "face", name: "Face" },
  { id: "body", name: "Body" },
  { id: "shoes", name: "Shoes" },
  { id: "skin", name: "Skin" },
] as const

export type WardrobeTab = (typeof WARDROBE_TABS)[number]["id"]

export type PictureKind = ChoiceKind | "expression"

export type ColorField = "hairColor" | "skinColor"

export type PanelItem = {
  key: string
  name: string
  worn: (worn: Appearance) => boolean
  wear: () => void
  picture?: string
  hex?: string
  picks?: ColorField
}

export type PanelSection = { title?: string; columns: number; items: readonly PanelItem[] }

type Focus = { section: number; item: number }

export const FALLBACK_COLOR = "#ffffff"

const ON_TABS = -1

const TILE_COLUMNS = 4

const FACE_COLUMNS = 3

const COLOR_COLUMNS = 10

const HUE_STEP = 10

const BRIGHTNESS_STEP = 0.06

const TABS_FOCUS: Focus = { section: ON_TABS, item: 0 }

const openStore = valueStore(false)

const tabStore = valueStore<WardrobeTab>("hair")

const focusStore = valueStore<Focus>(TABS_FOCUS)

const pickingStore = valueStore(false)

const imagesStore = valueStore<Record<string, string>>({})

export const useWardrobeOpen = openStore.use

export const isWardrobeOpen = openStore.get

export const useWardrobeTab = tabStore.use

export const wardrobeTab = tabStore.get

export const useWardrobeFocus = focusStore.use

export const usePickingColor = pickingStore.use

export const useWardrobeImages = imagesStore.use

export function addWardrobeImage(key: string, image: string) {
  imagesStore.set({ ...imagesStore.get(), [key]: image })
}

export function pictureKey(kind: PictureKind, id: string) {
  return `${kind}:${id}`
}

export function openWardrobe() {
  if (openStore.get()) return
  focusStore.set(TABS_FOCUS)
  pickingStore.set(false)
  openStore.set(true)
  openPanel()
}

export function closeWardrobe() {
  if (!openStore.get()) return
  openStore.set(false)
  closePanel()
}

export function showWardrobeTab(tab: WardrobeTab) {
  tabStore.set(tab)
  focusStore.set(TABS_FOCUS)
  pickingStore.set(false)
}

export function togglePicking() {
  pickingStore.set(!pickingStore.get())
}

export function sectionsOf(tab: WardrobeTab, worn: Appearance): PanelSection[] {
  switch (tab) {
    case "hair":
      return [tiles("hair", HAIRSTYLES), ...(colorlessHairNote(worn.hair) ? [] : hairColors)]
    case "face":
      return [tiles("expression", EXPRESSION_CHOICES, FACE_COLUMNS)]
    case "body":
      return [tiles("outfit", OUTFITS)]
    case "shoes":
      return [tiles("shoes", SHOES)]
    case "skin":
      return [{ title: "Skin", ...colors("skinColor", SKIN_COLORS) }, customColor("skinColor")]
  }
}

export function chooseItem(section: number, item: number) {
  focusStore.set({ section, item })
  const chosen = sectionsOf(tabStore.get(), appearance())[section].items[item]
  if (chosen.picks) togglePicking()
  else chosen.wear()
}

export function moveInWardrobe(across: StepDirection, upward: StepDirection) {
  const focus = focusStore.get()
  const sections = sectionsOf(tabStore.get(), appearance())
  const focused = sections[focus.section]?.items[focus.item]
  if (pickingStore.get() && focused?.picks) {
    const field = focused.picks
    const from = appearance()[field] ?? FALLBACK_COLOR
    changeAppearance({ [field]: shiftColor(from, across * HUE_STEP, upward * BRIGHTNESS_STEP) })
    return
  }
  if (focus.section === ON_TABS) {
    if (across !== 0) stepTab(across)
    else if (upward < 0) focusOn(sections, 0, wornIn(sections[0]))
    return
  }
  const { columns, items } = sections[focus.section]
  const next = focus.item + across - upward * columns
  if (next >= 0 && next < items.length) return focusOn(sections, focus.section, next)
  if (upward > 0) {
    if (focus.section === 0) return focusStore.set(TABS_FOCUS)
    const above = sections[focus.section - 1]
    return focusOn(sections, focus.section - 1, above.items.length - 1)
  }
  const onLastRow = Math.floor(focus.item / columns) === Math.floor((items.length - 1) / columns)
  if (upward < 0 && !onLastRow) return focusOn(sections, focus.section, items.length - 1)
  if (upward < 0 && focus.section < sections.length - 1) focusOn(sections, focus.section + 1, 0)
}

export function confirmInWardrobe() {
  const { section, item } = focusStore.get()
  const focused = sectionsOf(tabStore.get(), appearance())[section]?.items[item]
  if (focused?.picks) togglePicking()
}

export function cancelInWardrobe() {
  if (pickingStore.get()) pickingStore.set(false)
  else closeWardrobe()
}

export function stepTab(step: StepDirection) {
  const at = WARDROBE_TABS.findIndex(({ id }) => id === tabStore.get())
  const next = Math.min(Math.max(at + step, 0), WARDROBE_TABS.length - 1)
  showWardrobeTab(WARDROBE_TABS[next].id)
}

function focusOn(sections: readonly PanelSection[], section: number, item: number) {
  focusStore.set({ section, item })
  sections[section].items[item].wear()
}

function wornIn({ items }: PanelSection) {
  return Math.max(
    items.findIndex((item) => item.worn(appearance())),
    0,
  )
}

function tiles(
  kind: PictureKind,
  choices: readonly WardrobeChoice[],
  columns = TILE_COLUMNS,
): PanelSection {
  return {
    columns,
    items: choices.map(({ id, name }) => ({
      key: id,
      name,
      picture: pictureKey(kind, id),
      worn: (worn) => worn[kind] === id,
      wear: () => changeAppearance({ [kind]: id }),
    })),
  }
}

function colors(field: ColorField, choices: readonly NamedColor[]): PanelSection {
  return {
    columns: COLOR_COLUMNS,
    items: choices.map(({ name, hex }) => ({
      key: hex,
      name,
      hex,
      worn: (worn) => worn[field]?.toLowerCase() === hex,
      wear: () => changeAppearance({ [field]: hex }),
    })),
  }
}

function customColor(field: ColorField): PanelSection {
  return {
    columns: 1,
    items: [
      {
        key: "custom",
        name: "Custom color",
        picks: field,
        worn: () => false,
        wear: () => {},
      },
    ],
  }
}

const hairColors: PanelSection[] = [
  { title: "Natural", ...colors("hairColor", NATURAL_HAIR_COLORS) },
  { title: "Bold", ...colors("hairColor", BOLD_HAIR_COLORS) },
  customColor("hairColor"),
]
