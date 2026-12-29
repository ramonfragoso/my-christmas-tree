import { Leva } from "leva"
import { useState } from "react"
import { IN_DEVELOPMENT } from "@/debug/development"
import { isTouchDevice } from "@/touch/touchDevice"
import { TUNING_PANEL_THEME } from "./canvasSettings"

const FOLDED_AWAY = "w-28"

const UNFOLDED = "max-w-[370px]"

export function TuningPanel() {
  const [collapsed, setCollapsed] = useState(isTouchDevice)

  return (
    <div
      className={`fixed top-1 right-1 z-50 max-h-[calc(100cqh-0.5rem)] overflow-x-hidden overflow-y-auto overscroll-contain rounded-md ${collapsed ? FOLDED_AWAY : UNFOLDED}`}
    >
      <Leva
        fill
        hidden={!IN_DEVELOPMENT}
        collapsed={{ collapsed, onChange: setCollapsed }}
        theme={TUNING_PANEL_THEME}
      />
    </div>
  )
}
