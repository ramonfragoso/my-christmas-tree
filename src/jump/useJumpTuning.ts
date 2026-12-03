import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function useJumpTuning() {
  return useTuningControls(
    "Jump",
    {
      maxJumpHeight: slider(2, 0.2, 6, 0.05, "Meters the feet rise while Jump is held"),
      minJumpHeight: slider(
        0.6,
        0.1,
        4,
        0.05,
        "Meters the feet rise on a tap of Jump; after letting go the Player always coasts up about this much more",
      ),
      timeToPeak: slider(
        0.38,
        0.1,
        1.5,
        0.01,
        "Seconds from take-off to the top of a held Jump; with the two heights it sets the launch speed, how long holding keeps the Player rising, and the gravity it coasts under",
      ),
      peakHangSpeed: slider(
        1.5,
        0,
        6,
        0.05,
        "Vertical speed in m/s around the top of a held Jump where gravity eases",
      ),
      peakGravityScale: slider(
        0.5,
        0.1,
        1,
        0.01,
        "Gravity multiplier near the top of a held Jump (the hang)",
      ),
      fallGravityScale: slider(
        1.6,
        1,
        4,
        0.05,
        "Gravity multiplier while falling, after the top or walking off an edge",
      ),
      maxFallSpeed: slider(20, 2, 60, 0.5, "Fastest the Player falls, in m/s"),
      coyoteTime: slider(
        0.1,
        0,
        0.4,
        0.01,
        "Seconds after walking off an edge in which Jump still works (never after a Jump)",
      ),
      jumpBufferTime: slider(
        0.12,
        0,
        0.4,
        0.01,
        "Seconds a Jump pressed before landing is kept and done on landing",
      ),
    },
    { collapsed: true },
  )
}

export type JumpTuning = ReturnType<typeof useJumpTuning>
