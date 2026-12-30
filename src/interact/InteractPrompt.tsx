import { ControlGlyph } from "@/controls/ControlGlyph"
import { useInputDevice } from "@/input/inputDevice"
import "@/ui/ui.css"
import "./interactPrompt.css"
import { interactPrompt } from "./interactPrompt"

export function InteractPrompt() {
  const prompts = interactPrompt.use()
  const device = useInputDevice()
  if (!prompts || device === "touch") return null

  return (
    <div className="ui interact-prompt">
      {prompts.map(({ control, does, detail }) => (
        <div key={does} className="interact-tag">
          <ControlGlyph control={control} />
          <span className="interact-does">{does}</span>
          {detail && <span className="interact-detail">{detail}</span>}
        </div>
      ))}
    </div>
  )
}
