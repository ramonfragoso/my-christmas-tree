import { ControlGlyph } from "@/controls/ControlGlyph"
import { useInputDevice } from "@/input/inputDevice"
import { usePanelOpen } from "@/input/openPanel"
import { mayStartOver, useAttempt } from "./attempt"
import { StarTimes } from "./StarTimes"
import "@/ui/ui.css"
import "./timeTrial.css"

export function StarChecklist() {
  const { splits } = useAttempt()
  const panelOpen = usePanelOpen()
  const withButtons = useInputDevice() !== "touch"

  return (
    <div className="ui star-checklist" data-hidden={panelOpen}>
      <StarTimes splits={splits} className="star-checklist-times" />
      {withButtons && mayStartOver() && (
        <p className="star-checklist-hint">
          <ControlGlyph control="startOver" />
          Start over
        </p>
      )}
    </div>
  )
}
