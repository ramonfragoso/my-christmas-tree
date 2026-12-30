import { settings } from "@/options/settings"
import { touchFeel } from "./touchFeel"

export const LIGHT_BUZZ = 8

export const FIRM_BUZZ = 22

export function buzz(milliseconds: number) {
  if (touchFeel.buzzes && settings().vibration) navigator.vibrate?.(milliseconds)
}
