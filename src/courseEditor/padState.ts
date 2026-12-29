import { valueStore } from "@/events/valueStore"
import { type GamepadState, gamepadTouched } from "@/input/gamepad"
import type { InputDevice } from "@/input/inputDevice"

export type PadModifier = "turn" | "size" | null

export type HoldProgress = { share: number; does: string }

const PROGRESS_STEPS = 20

const deviceStore = valueStore<InputDevice>("keyboard")

const fastFlightStore = valueStore(false)

const modifierStore = valueStore<PadModifier>(null)

const holdProgressStore = valueStore<HoldProgress | null>(null)

const pickerFocusStore = valueStore(0)

const settingsOpenStore = valueStore(false)

const settingsRowStore = valueStore(0)

export const useEditorDevice = deviceStore.use

export const editorDevice = deviceStore.get

export const useFastFlight = fastFlightStore.use

export const fastFlight = fastFlightStore.get

export const usePadModifier = modifierStore.use

export const setPadModifier = modifierStore.set

export const useHoldProgress = holdProgressStore.use

export const usePickerFocus = pickerFocusStore.use

export const pickerFocus = pickerFocusStore.get

export const setPickerFocus = pickerFocusStore.set

export const useSettingsOpen = settingsOpenStore.use

export const settingsOpen = settingsOpenStore.get

export const useSettingsRow = settingsRowStore.use

export const settingsRow = settingsRowStore.get

export const setSettingsRow = settingsRowStore.set

export function usingPad() {
  return deviceStore.get() !== "keyboard"
}

export function followPad(gamepad: GamepadState) {
  if (gamepad.family && gamepadTouched(gamepad)) deviceStore.set(gamepad.family)
}

export function followMouseAndKeys() {
  deviceStore.set("keyboard")
}

export function toggleFastFlight() {
  fastFlightStore.set(!fastFlightStore.get())
}

export function openSettings() {
  settingsRowStore.set(0)
  settingsOpenStore.set(true)
}

export function closeSettings() {
  settingsOpenStore.set(false)
}

export function showHoldProgress(share: number, does: string) {
  const stepped = Math.round(share * PROGRESS_STEPS) / PROGRESS_STEPS
  const shown = holdProgressStore.get()
  if (shown && shown.share === stepped && shown.does === does) return
  holdProgressStore.set({ share: stepped, does })
}

export function hideHoldProgress() {
  holdProgressStore.set(null)
}
