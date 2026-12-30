import { ControlGlyph } from "@/controls/ControlGlyph"
import { useInputDevice } from "@/input/inputDevice"
import { StarIcon } from "@/ui/StarIcon"
import "@/ui/ui.css"
import "./interactPrompt.css"
import { interactPrompt } from "./interactPrompt"

export function InteractPrompt() {
  const prompts = interactPrompt.use()
  const device = useInputDevice()
  const withButtons = device !== "touch"
  const shown = prompts?.filter(({ control }) => withButtons || !control)
  if (!shown?.length) return null

  return (
    <div className="ui interact-prompt">
      {shown.map(({ control, does, detail }) => (
        <div key={does} className="interact-tag">
          {control ? <ControlGlyph control={control} /> : <StarIcon className="interact-star" />}
          <span className="interact-does">{does}</span>
          {detail && <span className="interact-detail">{detail}</span>}
        </div>
      ))}
    </div>
  )
}
