import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"
import type { PropKind } from "./propKinds"

const MASS_HINT = "Kilograms at scale 1; the mass grows with the cube of the Prop's scale"

const LIGHTEST = 0.5

const HEAVIEST = 500

const MASS_STEP = 0.5

export function usePropTuning() {
  return useTuningControls(
    "Props",
    {
      woodCrateMass: slider(20, LIGHTEST, HEAVIEST, MASS_STEP, `Wood Crate: ${MASS_HINT}`),
      metalCrateMass: slider(80, LIGHTEST, HEAVIEST, MASS_STEP, `Metal Crate: ${MASS_HINT}`),
      giftBoxMass: slider(4, LIGHTEST, HEAVIEST, MASS_STEP, `Gift Box: ${MASS_HINT}`),
      plankMass: slider(15, LIGHTEST, HEAVIEST, MASS_STEP, `Plank: ${MASS_HINT}`),
      platformMass: slider(120, LIGHTEST, HEAVIEST, MASS_STEP, `Platform: ${MASS_HINT}`),
      cornerPlatformMass: slider(
        80,
        LIGHTEST,
        HEAVIEST,
        MASS_STEP,
        `Corner Platform: ${MASS_HINT}`,
      ),
      targetMass: slider(12, LIGHTEST, HEAVIEST, MASS_STEP, `Target: ${MASS_HINT}`),
      candyCaneMass: slider(2, LIGHTEST, HEAVIEST, MASS_STEP, `Candy Cane: ${MASS_HINT}`),
      playerPush: slider(
        60,
        10,
        200,
        1,
        "Kilograms the Player counts as when it walks into a Loose Prop; a Prop much heavier barely moves",
      ),
      friction: slider(0.6, 0, 1.5, 0.05, "Friction of every Prop against what it touches"),
      bounciness: slider(0.1, 0, 1, 0.05, "How much a Prop bounces back when it lands or is hit"),
      throwSpin: slider(
        2,
        0,
        10,
        0.1,
        "Turns per second of tumble a thrown Crate or Gift Box leaves the hands with",
      ),
      tiedTargetTopSpeed: slider(
        25,
        5,
        60,
        1,
        "Meters per second a Target on a Tether may move at most; it keeps a Topple from flinging it away",
      ),
      tetherThickness: slider(0.025, 0.005, 0.1, 0.001, "Radius in meters of the drawn Tethers"),
      tetherColor: { value: "#c8b48a", hint: "Color of every drawn Tether" },
    },
    { collapsed: true },
  )
}

export type PropTuning = ReturnType<typeof usePropTuning>

export function massOf(kind: PropKind, scale: number, tuning: PropTuning) {
  return massAtScaleOne(kind, tuning) * scale ** 3
}

function massAtScaleOne(kind: PropKind, tuning: PropTuning) {
  switch (kind) {
    case "wood-crate":
      return tuning.woodCrateMass
    case "metal-crate":
      return tuning.metalCrateMass
    case "gift-box":
      return tuning.giftBoxMass
    case "plank":
      return tuning.plankMass
    case "platform":
      return tuning.platformMass
    case "corner-platform":
      return tuning.cornerPlatformMass
    case "candy-cane":
      return tuning.candyCaneMass
    case "target":
      return tuning.targetMass
    case "plunger":
    case "plunger-machine":
    case "wardrobe":
    case "checkpoint":
    case "star":
    case "star-station":
      return 0
  }
}
