import { aimingStore } from "./aimState"

export function Crosshair() {
  const aiming = aimingStore.use()
  if (!aiming) return null

  return (
    <div className="pointer-events-none fixed left-1/2 top-1/2 z-10 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-black/40" />
  )
}
