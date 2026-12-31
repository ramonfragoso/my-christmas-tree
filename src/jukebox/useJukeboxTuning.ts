import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function useJukeboxTuning() {
  return useTuningControls(
    "Sound.Jukebox",
    {
      volume: slider(
        0.8,
        0,
        2,
        0.01,
        "Loudness of the songs at full music volume; 1 is as encoded, 0 silent",
      ),
      fadeInTime: slider(2, 0, 8, 0.1, "Seconds the music takes to fade in on coming inside"),
      fadeOutTime: slider(0.6, 0, 4, 0.1, "Seconds the music takes to fade out on leaving"),
    },
    { collapsed: true },
  )
}
