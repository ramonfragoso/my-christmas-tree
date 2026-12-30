import "@/ui/ui.css"
import { crosshairStore } from "./aimState"
import "./throwing.css"

export function Crosshair() {
  const shown = crosshairStore.use()
  if (!shown) return null

  return (
    <svg className="crosshair" viewBox="0 0 26 26" aria-hidden>
      <circle cx="13" cy="13" r="9" fill="none" stroke="var(--ink)" strokeWidth="5.5" />
      <circle cx="13" cy="13" r="9" fill="none" stroke="var(--snow)" strokeWidth="2.6" />
      <circle cx="13" cy="13" r="2.6" fill="var(--gold)" stroke="var(--ink)" strokeWidth="1.4" />
    </svg>
  )
}
