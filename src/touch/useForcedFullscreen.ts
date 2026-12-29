import { useEffect } from "react"
import { isAppleTouchDevice, isInstalled, useTouchDevice } from "./touchDevice"

type LockOrientation = (orientation: "landscape") => Promise<void>

type LockableOrientation = ScreenOrientation & { lock?: LockOrientation }

export function useForcedFullscreen() {
  const touch = useTouchDevice()

  useEffect(() => {
    if (!touch || isAppleTouchDevice() || isInstalled()) return
    window.addEventListener("pointerup", takeTheWholeScreen)
    return () => window.removeEventListener("pointerup", takeTheWholeScreen)
  }, [touch])
}

async function takeTheWholeScreen() {
  if (document.fullscreenElement || !document.fullscreenEnabled) return
  try {
    await document.documentElement.requestFullscreen({ navigationUI: "hide" })
    await (screen.orientation as LockableOrientation).lock?.("landscape")
  } catch {
    return
  }
}
