import { valueStore } from "@/events/valueStore"
import { isTouchDevice } from "@/touch/touchDevice"

export const SHARPNESS_CHOICES = ["low", "medium", "high"] as const

export type Sharpness = (typeof SHARPNESS_CHOICES)[number]

export type Settings = {
  gameVolume: number
  interfaceVolume: number
  lookSpeed: number
  invertLook: boolean
  calm: boolean | null
  vibration: boolean
  sharpness: Sharpness
  shadows: boolean | null
  softShading: boolean | null
  glow: boolean | null
}

export const VOLUME_RANGE = { least: 0, most: 1, step: 0.1 }

export const LOOK_SPEED_RANGE = { least: 0.3, most: 2, step: 0.1 }

export const DEFAULT_SETTINGS: Settings = {
  gameVolume: 1,
  interfaceVolume: 1,
  lookSpeed: 1,
  invertLook: false,
  calm: null,
  vibration: true,
  sharpness: "high",
  shadows: null,
  softShading: null,
  glow: null,
}

const KEPT_AS = "settings"

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)"

const store = valueStore<Settings>(DEFAULT_SETTINGS)

const memory = { recalled: false }

export const settings = store.get

export const useSettings = store.use

export function changeSettings(change: Partial<Settings>) {
  store.set({ ...store.get(), ...change })
  try {
    localStorage.setItem(KEPT_AS, JSON.stringify(store.get()))
  } catch {
    memory.recalled = true
  }
}

export function recallSettings() {
  if (memory.recalled) return
  memory.recalled = true
  store.set(readKept())
}

export function isCalm() {
  return settings().calm ?? window.matchMedia(REDUCED_MOTION).matches
}

export function affordedByDefault() {
  return !isTouchDevice()
}

function readKept(): Settings {
  try {
    const kept = JSON.parse(localStorage.getItem(KEPT_AS) ?? "{}") as Partial<Settings>
    return {
      gameVolume: within(kept.gameVolume, VOLUME_RANGE) ?? DEFAULT_SETTINGS.gameVolume,
      interfaceVolume:
        within(kept.interfaceVolume, VOLUME_RANGE) ?? DEFAULT_SETTINGS.interfaceVolume,
      lookSpeed: within(kept.lookSpeed, LOOK_SPEED_RANGE) ?? DEFAULT_SETTINGS.lookSpeed,
      invertLook: chosen(kept.invertLook) ?? DEFAULT_SETTINGS.invertLook,
      calm: chosen(kept.calm),
      vibration: chosen(kept.vibration) ?? DEFAULT_SETTINGS.vibration,
      sharpness:
        SHARPNESS_CHOICES.find((choice) => choice === kept.sharpness) ?? DEFAULT_SETTINGS.sharpness,
      shadows: chosen(kept.shadows),
      softShading: chosen(kept.softShading),
      glow: chosen(kept.glow),
    }
  } catch {
    return DEFAULT_SETTINGS
  }
}

function chosen(value: unknown) {
  return typeof value === "boolean" ? value : null
}

function within(value: unknown, { least, most }: { least: number; most: number }) {
  if (typeof value !== "number" || !Number.isFinite(value)) return null
  return Math.min(Math.max(value, least), most)
}
