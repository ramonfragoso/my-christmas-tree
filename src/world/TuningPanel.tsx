import { Leva } from "leva"
import { IN_DEVELOPMENT } from "@/debug/development"
import { TUNING_PANEL_THEME } from "./canvasSettings"

export function TuningPanel() {
  return (
    <div className="fixed top-1 right-1 z-50 max-h-[calc(100vh-0.5rem)] max-w-[370px] overflow-x-hidden overflow-y-auto overscroll-contain rounded-md">
      <Leva fill hidden={!IN_DEVELOPMENT} theme={TUNING_PANEL_THEME} />
    </div>
  )
}
