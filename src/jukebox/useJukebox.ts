import { useEffect } from "react"
import { usePaused } from "@/gameFlow/gameFlow"
import { readGamepad } from "@/input/gamepad"
import { createPadReader } from "@/input/padButtons"
import { playInterfaceSound } from "@/ui/interfaceSounds"
import { followSongs, isSongPlaying, useJukeboxPlace } from "./jukebox"
import {
  canOpenJukeboxMenu,
  closeJukeboxMenu,
  closeWithPauseMenu,
  toggleJukeboxMenu,
  useJukeboxMenuOpen,
} from "./jukeboxMenu"
import { pauseSong, playSong } from "./songPlayback"
import { useDeviceMediaKeys } from "./useDeviceMediaKeys"

const JUKEBOX_KEY = "KeyM"

const JUKEBOX_PAD_BUTTON = "north"

const NO_TIME = 0

const BACK_IN_VIEW_FADE = 0.4

export function useJukebox() {
  const paused = usePaused()
  const away = useJukeboxPlace() === "away"
  useEffect(followSongs, [])
  useDeviceMediaKeys()
  useSilenceWhileHidden()
  useJukeboxButtons()

  useEffect(() => {
    if (!paused) closeWithPauseMenu()
  }, [paused])

  useEffect(() => {
    if (away) closeJukeboxMenu()
  }, [away])
}

function useSilenceWhileHidden() {
  useEffect(() => {
    function followPage() {
      if (!isSongPlaying()) return
      if (document.hidden) pauseSong(0)
      else playSong(BACK_IN_VIEW_FADE)
    }

    document.addEventListener("visibilitychange", followPage)
    return () => document.removeEventListener("visibilitychange", followPage)
  }, [])
}

function useJukeboxButtons() {
  const menuOpen = useJukeboxMenuOpen()

  useEffect(() => {
    const reader = createPadReader()
    let frame = 0
    reader.update(readGamepad(), NO_TIME)

    function toggle() {
      if (!menuOpen && !canOpenJukeboxMenu()) return
      playInterfaceSound(menuOpen ? "uiBack" : "uiPress")
      toggleJukeboxMenu()
    }

    function handleKey(event: KeyboardEvent) {
      const withModifier = event.ctrlKey || event.metaKey || event.altKey
      if (event.code === JUKEBOX_KEY && !event.repeat && !withModifier) toggle()
    }

    function poll() {
      frame = requestAnimationFrame(poll)
      reader.update(readGamepad(), NO_TIME)
      if (reader.pressed(JUKEBOX_PAD_BUTTON)) toggle()
    }

    window.addEventListener("keydown", handleKey)
    frame = requestAnimationFrame(poll)
    return () => {
      window.removeEventListener("keydown", handleKey)
      cancelAnimationFrame(frame)
    }
  }, [menuOpen])
}
