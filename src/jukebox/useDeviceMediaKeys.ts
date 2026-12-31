import { useEffect } from "react"
import {
  nextSong,
  pauseSongs,
  previousSong,
  resumeSongs,
  useJukeboxPlace,
  useSong,
} from "./jukebox"

const MEDIA_KEYS: [MediaSessionAction, () => void][] = [
  ["play", resumeSongs],
  ["pause", pauseSongs],
  ["nexttrack", nextSong],
  ["previoustrack", previousSong],
]

export function useDeviceMediaKeys() {
  const here = useJukeboxPlace() !== "away"
  const { name, artist } = useSong()

  useEffect(() => {
    if (!here || !("mediaSession" in navigator)) return
    for (const [action, handle] of MEDIA_KEYS) {
      navigator.mediaSession.setActionHandler(action, handle)
    }
    return () => {
      navigator.mediaSession.metadata = null
      for (const [action] of MEDIA_KEYS) navigator.mediaSession.setActionHandler(action, null)
    }
  }, [here])

  useEffect(() => {
    if (!here || !("mediaSession" in navigator)) return
    navigator.mediaSession.metadata = new MediaMetadata({ title: name, artist })
  }, [here, name, artist])
}
