import type { MouseEvent } from "react"
import { ControlGlyph } from "@/controls/ControlGlyph"
import { MusicIcon } from "@/touch/icons"
import { useJukeboxPlace } from "./jukebox"
import { toggleJukeboxMenu, useJukeboxInReach, useJukeboxMenuOpen } from "./jukeboxMenu"
import "@/ui/ui.css"
import "./jukebox.css"

export function JukeboxButton() {
  const away = useJukeboxPlace() === "away"
  const inReach = useJukeboxInReach()
  const menuOpen = useJukeboxMenuOpen()
  if (away) return null

  return (
    <div className="ui jukebox-place" data-hidden={!inReach}>
      <button
        type="button"
        tabIndex={-1}
        aria-label="Music"
        aria-expanded={menuOpen}
        className="jukebox-button"
        data-sound={menuOpen ? "uiBack" : "uiPress"}
        onMouseDown={keepFocusInTheGame}
        onClick={toggleJukeboxMenu}
      >
        <MusicIcon />
      </button>
      <span className="jukebox-glyph">
        <ControlGlyph control="music" />
      </span>
    </div>
  )
}

function keepFocusInTheGame(event: MouseEvent) {
  event.preventDefault()
}
