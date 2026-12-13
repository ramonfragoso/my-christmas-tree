import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function useLevelBounceTuning() {
  return useTuningControls(
    "Level Bounce",
    {
      bounceSpeed: slider(
        6,
        0,
        20,
        0.1,
        "Meters per second away from the Level's surface after any touch, however gentle",
      ),
      bounceShare: slider(
        0.3,
        0,
        1.5,
        0.01,
        "Share of the speed into the Level sent back out on top of the bounce speed; a harder hit throws further",
      ),
      bounceHop: slider(
        1,
        0,
        5,
        0.05,
        "Least height in meters a bounce lifts the Player, so even a sideways touch leaves the ground",
      ),
      controlTime: slider(
        0.4,
        0,
        2,
        0.01,
        "Seconds after a bounce until Walk steers fully again; holding toward the Tree cannot push straight back in",
      ),
    },
    { collapsed: true },
  )
}

export type LevelBounceTuning = ReturnType<typeof useLevelBounceTuning>
