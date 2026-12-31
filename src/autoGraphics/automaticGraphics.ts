import { valueStore } from "@/events/valueStore"
import { changeSettings, type Settings, settings } from "@/options/settings"
import { isTouchDevice, useTouchDevice } from "@/touch/touchDevice"
import { startFit } from "./graphicsFit"
import { FULL_LEVEL, type Graphics, GRAPHICS_LEVELS, PHONE_GRAPHICS } from "./graphicsLevels"

const fittedStore = valueStore<number | null>(null)

export const setFittedLevel = fittedStore.set

export function useAutomaticGraphics() {
  const level = fittedStore.use()
  return useTouchDevice() ? PHONE_GRAPHICS : graphicsAt(level)
}

export function graphicsInUse() {
  return withChosen(settings(), automaticGraphics())
}

export function withChosen(chosen: Settings, automatic: Graphics): Graphics {
  return {
    softShading: chosen.softShading ?? automatic.softShading,
    shadows: chosen.shadows ?? automatic.shadows,
    glow: chosen.glow ?? automatic.glow,
    sharpness: chosen.sharpness ?? automatic.sharpness,
  }
}

export function isAutomatic({ softShading, shadows, glow, sharpness }: Settings) {
  return [softShading, shadows, glow, sharpness].every((choice) => choice === null)
}

export function chooseAutomatic(automatic: boolean) {
  if (!automatic) {
    changeSettings(graphicsInUse())
    return
  }
  changeSettings({
    softShading: null,
    shadows: null,
    glow: null,
    sharpness: null,
  })
  if (!isTouchDevice() && fittedStore.get() === null) startFit()
}

function automaticGraphics() {
  return isTouchDevice() ? PHONE_GRAPHICS : graphicsAt(fittedStore.get())
}

function graphicsAt(level: number | null) {
  return GRAPHICS_LEVELS[level ?? FULL_LEVEL].graphics
}
