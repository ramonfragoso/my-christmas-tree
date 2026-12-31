import { valueStore } from "@/events/valueStore"

export const SHARPNESS_CHOICES = ["low", "medium", "high"] as const

export type Sharpness = (typeof SHARPNESS_CHOICES)[number]

export type Settings = {
  gameVolume: number
  interfaceVolume: number
  musicVolume: number
  lookSpeed: number
  invertLook: boolean
  calm: boolean | null
  vibration: boolean
  sharpness: Sharpness | null
  shadows: boolean | null
  softShading: boolean | null
  glow: boolean | null
}

type KeptSettings = Partial<Settings> & { format?: number }

export const VOLUME_RANGE = { least: 0, most: 1, step: 0.1 }

export const LOOK_SPEED_RANGE = { least: 0.3, most: 2, step: 0.1 }

export const DEFAULT_SETTINGS: Settings = {
  gameVolume: 1,
  interfaceVolume: 1,
  musicVolume: 0.6,
  lookSpeed: 1,
  invertLook: false,
  calm: null,
  vibration: true,
  sharpness: null,
  shadows: null,
  softShading: null,
  glow: null,
}

const KEPT_AS = "settings"

const KEPT_FORMAT = 2

const SHARPNESS_NOBODY_CHOSE: Sharpness = "high"

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)"

const store = valueStore<Settings>(DEFAULT_SETTINGS)

const memory = { recalled: false }

export const settings = store.get

export const useSettings = store.use

export function changeSettings(change: Partial<Settings>) {
  store.set({ ...store.get(), ...change })
  try {
    localStorage.setItem(KEPT_AS, JSON.stringify({ ...store.get(), format: KEPT_FORMAT }))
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

function readKept(): Settings {
  try {
    const kept = JSON.parse(localStorage.getItem(KEPT_AS) ?? "{}") as KeptSettings
    return {
      gameVolume: within(kept.gameVolume, VOLUME_RANGE) ?? DEFAULT_SETTINGS.gameVolume,
      interfaceVolume:
        within(kept.interfaceVolume, VOLUME_RANGE) ?? DEFAULT_SETTINGS.interfaceVolume,
      musicVolume: within(kept.musicVolume, VOLUME_RANGE) ?? DEFAULT_SETTINGS.musicVolume,
      lookSpeed: within(kept.lookSpeed, LOOK_SPEED_RANGE) ?? DEFAULT_SETTINGS.lookSpeed,
      invertLook: chosen(kept.invertLook) ?? DEFAULT_SETTINGS.invertLook,
      calm: chosen(kept.calm),
      vibration: chosen(kept.vibration) ?? DEFAULT_SETTINGS.vibration,
      sharpness: chosenSharpness(kept),
      shadows: chosen(kept.shadows),
      softShading: chosen(kept.softShading),
      glow: chosen(kept.glow),
    }
  } catch {
    return DEFAULT_SETTINGS
  }
}

function chosenSharpness({ sharpness, format }: KeptSettings) {
  if (format !== KEPT_FORMAT && sharpness === SHARPNESS_NOBODY_CHOSE) return null
  return SHARPNESS_CHOICES.find((choice) => choice === sharpness) ?? null
}

function chosen(value: unknown) {
  return typeof value === "boolean" ? value : null
}

function within(value: unknown, { least, most }: { least: number; most: number }) {
  if (typeof value !== "number" || !Number.isFinite(value)) return null
  return Math.min(Math.max(value, least), most)
}
