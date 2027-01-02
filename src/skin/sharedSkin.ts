import { valueStore } from "@/events/valueStore"
import type { PlayerSkin } from "./PlayerSkin"
import { DEFAULT_SKIN_SETTINGS } from "./skinSettings"

const store = valueStore<PlayerSkin | null>(null)

export const useSharedSkin = store.use

export const shareSkin = store.set

export function shownSkinColor() {
  return store.get()?.skinColor ?? DEFAULT_SKIN_SETTINGS.skinColor
}
