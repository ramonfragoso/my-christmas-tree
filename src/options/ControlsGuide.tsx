import { type Control, CONTROL_GLYPHS } from "@/controls/controls"
import { ControlGlyph } from "@/controls/ControlGlyph"
import { useInputDevice } from "@/input/inputDevice"

const GUIDE: { control: Control; does: string }[] = [
  { control: "walk", does: "Walk" },
  { control: "look", does: "Look around" },
  { control: "jump", does: "Jump" },
  { control: "interact", does: "Grab, release, open" },
  { control: "aim", does: "Aim what you carry" },
  { control: "throw", does: "Throw, hold for power" },
  { control: "music", does: "Music, inside the Room" },
  { control: "checkpoint", does: "Back to checkpoint" },
  { control: "startOver", does: "Start over, Time Trial" },
  { control: "pause", does: "Pause" },
]

export function ControlsGuide() {
  const glyphs = CONTROL_GLYPHS[useInputDevice()]
  const shown = GUIDE.filter(({ control }) => glyphs[control].length > 0)

  return (
    <dl className="controls-guide">
      {shown.map(({ control, does }) => (
        <div key={control} className="row">
          <dt>
            <ControlGlyph control={control} />
          </dt>
          <dd>{does}</dd>
        </div>
      ))}
    </dl>
  )
}
