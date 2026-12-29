import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

const COLLAPSED = { collapsed: true }

const HAT_TAIL = {
  stiffness: 70,
  tipSoftness: 0.8,
  damping: 5,
  weight: 0.12,
  fullStretchSpeed: 5,
  stretch: 0.3,
  trail: 0.18,
  idleSway: 0.12,
  idleRate: 0.45,
  windShake: 0.3,
  windRate: 5,
  fullWindSpeed: 7,
}

type DanglingSetting = keyof typeof HAT_TAIL

const DANGLING_HAIR = {
  stiffness: 55,
  tipSoftness: 0.85,
  damping: 6,
  weight: 0.09,
  fullStretchSpeed: 6,
  stretch: 0.08,
  trail: 0.1,
  idleSway: 0.05,
  idleRate: 0.4,
  windShake: 0.14,
  windRate: 4,
  fullWindSpeed: 7,
}

export function useHatTailTuning() {
  return useTuningControls("Hat Tail", danglingControls(HAT_TAIL), COLLAPSED)
}

export function useDanglingHairTuning() {
  return useTuningControls("Dangling Hair", danglingControls(DANGLING_HAIR), COLLAPSED)
}

function danglingControls(start: Record<DanglingSetting, number>) {
  return {
    stiffness: slider(start.stiffness, 5, 300, 1, "How hard it is pulled to where it wants to be"),
    tipSoftness: slider(
      start.tipSoftness,
      0.3,
      1,
      0.01,
      "Stiffness of each segment as a share of the one before; lower whips the tip more",
    ),
    damping: slider(
      start.damping,
      0.5,
      30,
      0.1,
      "How fast the swinging dies out; lower is bouncier",
    ),
    weight: slider(
      start.weight,
      0,
      0.6,
      0.005,
      "How much the head's sudden moves throw it about, as in the Run's bob and a landing",
    ),
    fullStretchSpeed: slider(
      start.fullStretchSpeed,
      0.5,
      20,
      0.1,
      "Vertical m/s at which a fall stands it straight up, and a rise pulls it straight down",
    ),
    stretch: slider(start.stretch, 0, 1, 0.01, "Longest it grows, as a share of its length"),
    trail: slider(start.trail, 0, 1, 0.01, "How far it trails behind per m/s along the ground"),
    idleSway: slider(start.idleSway, 0, 1, 0.01, "Slow dangling while standing still"),
    idleRate: slider(start.idleRate, 0, 3, 0.05, "Swings per second while standing still"),
    windShake: slider(start.windShake, 0, 1.5, 0.01, "Shaking added at full wind"),
    windRate: slider(start.windRate, 0, 15, 0.1, "Shakes per second at full wind"),
    fullWindSpeed: slider(
      start.fullWindSpeed,
      1,
      20,
      0.5,
      "Player speed in m/s at which the wind is at its full",
    ),
  }
}

export type DanglingTuning = Record<DanglingSetting, number>
