import { useEffect } from "react"
import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"
import { setMasterVolume } from "./audioEngine"

export function useSoundTuning() {
  const { master } = useTuningControls(
    "Sound",
    { master: slider(1, 0, 2, 0.01, "Loudness of every sound together; 0 mutes the game") },
    { collapsed: true },
  )

  useEffect(() => setMasterVolume(master), [master])
}
