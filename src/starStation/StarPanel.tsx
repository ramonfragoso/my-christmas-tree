import { type RefObject, useLayoutEffect, useRef } from "react"
import { useDragSideways } from "@/input/useDragSideways"
import { usePanelControls } from "@/input/usePanelControls"
import { useChosenStar } from "@/stars/chosenStar"
import { STAR_NAMES } from "@/stars/starKinds"
import { onStageTurn } from "@/touch/stage"
import { CoatPanel } from "@/ui/CoatPanel"
import { Hints } from "@/ui/Hints"
import { playInterfaceSound } from "@/ui/interfaceSounds"
import {
  chooseFocusedStar,
  chooseStarAt,
  closeStarPanel,
  moveStarFocus,
  starPanel,
  starPanelCover,
  turnStarByDrag,
  useStarFocus,
  useStarImages,
  useStarPanel,
} from "./starPanel"
import "./starPanel.css"

const CONTROLS = {
  move: moveStarFocus,
  confirm() {
    playInterfaceSound("uiConfirm")
    chooseFocusedStar()
  },
  cancel() {
    playInterfaceSound("uiBack")
    closeStarPanel()
  },
}

const HINTS = [
  { controls: ["confirm"], does: "Choose" },
  { controls: ["cancel"], does: "Close" },
] as const

export function StarPanel() {
  return useStarPanel() ? <OpenStarPanel /> : null
}

function OpenStarPanel() {
  const chosen = useChosenStar()
  const focus = useStarFocus()
  const images = useStarImages()
  const panel = useRef<HTMLDivElement>(null!)
  const kinds = starPanel()?.kinds ?? []
  usePanelControls(CONTROLS)
  useStarBeside(panel)
  const turning = useDragSideways(turnStarByDrag)

  return (
    <div className="star-panel-screen">
      <CoatPanel ref={panel} title="Star" className="star-panel">
        <button
          type="button"
          tabIndex={-1}
          aria-label="Close"
          className="star-panel-close"
          data-sound="uiBack"
          onClick={closeStarPanel}
        >
          <CloseIcon />
        </button>
        <div className="scrolls star-tiles">
          {kinds.map((kind, place) => (
            <button
              key={kind}
              type="button"
              tabIndex={-1}
              aria-pressed={kind === chosen}
              className={`tile ${place === focus ? "is-focused" : ""}`}
              data-sound="uiConfirm"
              onClick={() => chooseStarAt(place)}
            >
              <span
                className="star-tile-picture"
                style={images[kind] ? { backgroundImage: `url(${images[kind]})` } : undefined}
              />
              <span className="star-tile-name">{STAR_NAMES[kind]}</span>
            </button>
          ))}
        </div>
        <p className="star-panel-note">Drag beside this panel to turn the Star</p>
        <Hints hints={HINTS} />
      </CoatPanel>
      <div role="presentation" className="star-panel-beside" {...turning} />
    </div>
  )
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}

function useStarBeside(panel: RefObject<HTMLDivElement>) {
  useLayoutEffect(() => {
    const measure = () => {
      starPanelCover.pixels = panel.current.offsetLeft + panel.current.offsetWidth
    }
    measure()
    const stopWatchingTurns = onStageTurn(measure)
    window.addEventListener("resize", measure)
    return () => {
      stopWatchingTurns()
      window.removeEventListener("resize", measure)
    }
  }, [panel])
}
