import type { Control } from "@/controls/controls"
import { ControlGlyph } from "@/controls/ControlGlyph"

const GUIDE: { control: Control; does: string }[] = [
  { control: "walk", does: "Walk" },
  { control: "look", does: "Look around" },
  { control: "jump", does: "Jump" },
  { control: "interact", does: "Grab, release, open" },
  { control: "aim", does: "Aim what you carry" },
  { control: "throw", does: "Throw, hold for power" },
  { control: "music", does: "Music, inside the Room" },
  { control: "pause", does: "Pause" },
]

export function ControlsGuide() {
  return (
    <dl className="controls-guide">
      {GUIDE.map(({ control, does }) => (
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
