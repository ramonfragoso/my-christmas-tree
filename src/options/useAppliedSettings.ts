import { useEffect } from "react"
import { setChosenVolumes } from "@/sound/audioEngine"
import { recallSettings, useSettings } from "./settings"

export function useAppliedSettings() {
  const { gameVolume, interfaceVolume, musicVolume } = useSettings()

  useEffect(recallSettings, [])

  useEffect(
    () => setChosenVolumes({ game: gameVolume, interface: interfaceVolume, music: musicVolume }),
    [gameVolume, interfaceVolume, musicVolume],
  )
}
