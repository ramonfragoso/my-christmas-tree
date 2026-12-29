import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"
import type { BurstShape } from "./dustBursts"

const COLLAPSED = { collapsed: true }

const STEP_BURST: BurstShape = {
  count: 3,
  size: 0.65,
  opacity: 0.4,
  life: 0.8,
  spread: 1.6,
}

const JUMP_BURST: BurstShape = {
  count: 10,
  size: 1,
  opacity: 0.5,
  life: 0.9,
  spread: 2.6,
}

const LANDING_BURST: BurstShape = {
  count: 18,
  size: 1.5,
  opacity: 0.6,
  life: 1.2,
  spread: 5,
}

export function useDustTuning() {
  const look = useTuningControls(
    "Dust",
    {
      color: { value: "#e9dfd0", hint: "Color of the lit top of every puff" },
      shade: slider(0.3, 0, 1, 0.01, "How much darker the underside of a puff is; 0 is flat"),
      softness: slider(
        0.45,
        0.02,
        1,
        0.01,
        "How wide the edge of a puff blurs: low is a crisp cartoon cloud, high is smoke",
      ),
      drag: slider(3.5, 0.5, 10, 0.1, "How quickly puffs slow down after they burst out"),
      rise: slider(0.15, 0, 1.5, 0.01, "Meters per second puffs float up"),
    },
    COLLAPSED,
  )
  const steps = useTuningControls(
    "Dust.Steps",
    {
      fromSpeed: slider(
        0.9,
        0,
        1,
        0.01,
        "Share of Walk maxWalkSpeed from which Steps raise dust; 0 is at any speed",
      ),
      ...burstSliders(STEP_BURST, "Step"),
    },
    COLLAPSED,
  )
  const jump = useTuningControls("Dust.Jump", burstSliders(JUMP_BURST, "Jump"), COLLAPSED)
  const landing = useTuningControls(
    "Dust.Landing",
    {
      weakest: slider(
        0.35,
        0,
        1,
        0.01,
        "Share of the full dust the smallest Landing raises; it grows from there to the full one with the drop",
      ),
      ...burstSliders(LANDING_BURST, "Landing at full strength"),
    },
    COLLAPSED,
  )
  return {
    look,
    steps,
    jump,
    landing,
  }
}

function burstSliders(shape: BurstShape, what: string) {
  return {
    count: slider(shape.count, 0, 40, 1, `Puffs raised by a ${what}`),
    size: slider(shape.size, 0.05, 4, 0.01, `Meters across of the largest puffs of a ${what}`),
    opacity: slider(
      shape.opacity,
      0,
      1,
      0.01,
      `How solid each puff is; they add up where they overlap`,
    ),
    life: slider(shape.life, 0.1, 4, 0.05, "Seconds until the last puffs are gone"),
    spread: slider(
      shape.spread,
      0,
      15,
      0.1,
      "Meters per second the puffs burst out at; drag then slows them",
    ),
  }
}
