import { isAppleTouchDevice, isInstalled, useTouchDevice } from "./touchDevice"

export function HomeScreenHint() {
  const touch = useTouchDevice()
  if (!touch || !isAppleTouchDevice() || isInstalled()) return null

  return (
    <p className="text-center text-sm text-white/70">
      For full screen, tap Share, then Add to Home Screen, and open it from there.
    </p>
  )
}
