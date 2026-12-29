import { useSyncExternalStore } from "react"

const TOUCH_FIRST = "(pointer: coarse)"

const OPENED_FROM_HOME_SCREEN = "(display-mode: standalone), (display-mode: fullscreen)"

const APPLE_PHONE_OR_TABLET = /iPhone|iPad|iPod/

const DESKTOP_CLASS_IPAD = /Macintosh/

const MORE_THAN_A_MOUSE = 1

export function isTouchDevice() {
  return typeof window !== "undefined" && window.matchMedia(TOUCH_FIRST).matches
}

export function useTouchDevice() {
  return useSyncExternalStore(listen, isTouchDevice, unknownOnServer)
}

export function isAppleTouchDevice() {
  const { userAgent, maxTouchPoints } = navigator
  if (APPLE_PHONE_OR_TABLET.test(userAgent)) return true
  return DESKTOP_CLASS_IPAD.test(userAgent) && maxTouchPoints > MORE_THAN_A_MOUSE
}

export function isInstalled() {
  return window.matchMedia(OPENED_FROM_HOME_SCREEN).matches
}

function listen(changed: () => void) {
  const query = window.matchMedia(TOUCH_FIRST)
  query.addEventListener("change", changed)
  return () => query.removeEventListener("change", changed)
}

function unknownOnServer() {
  return false
}
