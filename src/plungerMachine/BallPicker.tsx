import { type CSSProperties, useEffect, useRef } from "react"
import type { StepDirection } from "@/input/padButtons"
import { usePanelControls } from "@/input/usePanelControls"
import { BALL_KIND_NAMES, BALL_KINDS } from "@/plungers/ballKinds"
import { CandyButton } from "@/ui/CandyButton"
import { CoatPanel } from "@/ui/CoatPanel"
import { Hints } from "@/ui/Hints"
import { playInterfaceSound } from "@/ui/interfaceSounds"
import {
  closeBallPicker,
  highlightBall,
  moveHighlight,
  selectBall,
  useBallImages,
  useBallPickerOpen,
  useHighlightedBall,
} from "./ballPicker"
import "./ballPicker.css"

const CONTROLS = {
  move(across: StepDirection) {
    moveHighlight(across)
  },
  confirm() {
    playInterfaceSound("uiConfirm")
    selectBall()
  },
  cancel() {
    playInterfaceSound("uiBack")
    closeBallPicker()
  },
}

const HINTS = [
  { controls: ["confirm"], does: "Take it" },
  { controls: ["cancel"], does: "Close" },
] as const

const COLUMNS = { "--balls": BALL_KINDS.length } as CSSProperties

export function BallPicker() {
  return useBallPickerOpen() ? <OpenBallPicker /> : null
}

function OpenBallPicker() {
  const highlighted = useHighlightedBall()
  const images = useBallImages()
  usePanelControls(CONTROLS)
  useSoundOfChange(highlighted)

  return (
    <div className="ball-picker">
      <CoatPanel title="Choose a Ball" className="arrives ball-picker-panel">
        <div className="ball-tiles" style={COLUMNS}>
          {BALL_KINDS.map((kind) => (
            <button
              key={kind}
              type="button"
              tabIndex={-1}
              aria-label={BALL_KIND_NAMES[kind]}
              aria-pressed={kind === highlighted}
              className="tile ball-tile"
              onClick={() => highlightBall(kind)}
            >
              <span
                style={images[kind] ? { backgroundImage: `url(${images[kind]})` } : undefined}
              />
            </button>
          ))}
        </div>
        <p className="ball-name">{BALL_KIND_NAMES[highlighted]}</p>
        <div className="ball-foot">
          <Hints hints={HINTS} />
          <CandyButton tabIndex={-1} sound="uiBack" onClick={closeBallPicker}>
            Close
          </CandyButton>
          <CandyButton tone="green" tabIndex={-1} sound="uiConfirm" onClick={selectBall}>
            Take it
          </CandyButton>
        </div>
      </CoatPanel>
    </div>
  )
}

function useSoundOfChange(highlighted: string) {
  const last = useRef(highlighted)

  useEffect(() => {
    if (last.current === highlighted) return
    last.current = highlighted
    playInterfaceSound("uiHover")
  }, [highlighted])
}
