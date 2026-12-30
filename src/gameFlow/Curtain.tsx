import { StarIcon } from "@/ui/StarIcon"
import "@/ui/ui.css"
import "./curtain.css"
import { useCurtain } from "./gameFlow"

export function Curtain() {
  const state = useCurtain()

  return (
    <div className="curtain" data-state={state} aria-hidden>
      <div className="curtain-half curtain-left" />
      <div className="curtain-half curtain-right" />
      <div className="curtain-star">
        <StarIcon />
      </div>
    </div>
  )
}
