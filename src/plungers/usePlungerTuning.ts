import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function usePlungerTuning() {
  return useTuningControls(
    "Plunger",
    {
      boxWidth: slider(
        0.14,
        0.04,
        0.4,
        0.01,
        "Width in meters of the box the Player, the Floor and the Balls touch around the Handle and Cup; thinner is harder to stand on. The hands still hold the Cup itself",
      ),
      ropeLength: slider(
        1.2,
        0.3,
        3,
        0.05,
        "Meters of Rope from the Handle's end to the Ball, on every Plunger",
      ),
      stickingAngle: slider(
        50,
        0,
        89,
        1,
        "Degrees the Cup may arrive off square to a surface and still stick; a more glancing hit leaves the Plunger Loose",
      ),
      handleLean: slider(
        0.3,
        0,
        1,
        0.01,
        "Share of the throw's slant a Stuck Plunger's Handle keeps: 0 stands it straight out of the surface, 1 leaves it at the angle it flew in",
      ),
      ropeThickness: slider(0.012, 0.003, 0.05, 0.001, "Radius in meters of the drawn Rope"),
      ropeDamping: slider(
        0.02,
        0,
        0.3,
        0.005,
        "Share of its speed the drawn Rope loses each frame; higher settles its wiggle sooner",
      ),
    },
    { collapsed: true },
  )
}

export type PlungerTuning = ReturnType<typeof usePlungerTuning>
