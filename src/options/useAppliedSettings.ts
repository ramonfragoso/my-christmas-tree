import { useEffect } from "react"
import { setChosenVolumes } from "@/sound/audioEngine"
import { recallSettings, useSettings } from "./settings"

export function useAppliedSettings() {
  const { gameVolume, interfaceVolume } = useSettings()

  useEffect(recallSettings, [])

  useEffect(() => setChosenVolumes(gameVolume, interfaceVolume), [gameVolume, interfaceVolume])
}
