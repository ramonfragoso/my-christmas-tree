import { chargeStore } from "./aimState"

const PERCENT = 100

export function ThrowBar() {
  const charge = chargeStore.use()
  if (charge === null) return null

  return (
    <div className="pointer-events-none fixed bottom-40 left-1/2 z-10 h-3 w-64 -translate-x-1/2 overflow-hidden rounded-full border-2 border-green-800 bg-black/70">
      <div className="h-full bg-green-500" style={{ width: `${charge * PERCENT}%` }} />
    </div>
  )
}
