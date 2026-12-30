import "@/ui/ui.css"
import { chargeStore } from "./aimState"
import "./throwing.css"

const PERCENT = 100

const FULL = 1

export function ThrowBar() {
  const charge = chargeStore.use()
  if (charge === null) return null

  return (
    <div className="throw-bar" data-full={charge >= FULL}>
      <div className="throw-bar-fill" style={{ height: `${charge * PERCENT}%` }} />
    </div>
  )
}
