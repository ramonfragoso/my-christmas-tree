import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function usePlungerMachineTuning() {
  return useTuningControls(
    "Plunger Machine",
    {
      screenColor: { value: "#ffffff", hint: "Color the Screen glows with" },
      screenGlow: slider(1.5, 0, 10, 0.1, "How brightly the Screen glows"),
      reach: slider(
        0.7,
        0.1,
        3,
        0.05,
        "Meters beyond arm's length from which the Player can use the Screen",
      ),
      spitSpeed: slider(
        4.5,
        1,
        15,
        0.1,
        "Meters per second the Plunger and its Ball are pushed out at; faster lands further away",
      ),
      spitAngle: slider(5, -30, 60, 1, "Degrees above the Iris's own facing the Plunger leaves at"),
      spread: slider(6, 0, 45, 1, "Most degrees to either side a Plunger may stray, at random"),
      ballSpeedShare: slider(
        0.6,
        0,
        1,
        0.05,
        "Share of the spit speed the Ball keeps once it is out; lower stops it nearer the Plunger Machine",
      ),
      openTime: slider(0.25, 0.05, 1.5, 0.01, "Seconds the Iris takes to open"),
      closeTime: slider(0.35, 0.05, 1.5, 0.01, "Seconds the Iris takes to close"),
      maxPlungers: slider(
        30,
        1,
        100,
        1,
        "Machine Plungers that can exist at once, over every Plunger Machine; the oldest is taken back past that. Applied on the next Play",
      ),
      bladeFront: { value: "#ffffff", hint: "Color of an Iris blade seen straight on" },
      bladeSlant: { value: "#00ff90", hint: "Color of an Iris blade seen at a slant" },
      bladeEdge: { value: "#ff00f3", hint: "Color of an Iris blade seen nearly edge on" },
      bladeMetalness: slider(
        0.85,
        0,
        1,
        0.01,
        "How metallic the Iris blades are; 1 as in Blender, but full metal reflects little in the Room and turns black",
      ),
      bladeRoughness: slider(0.3, 0, 1, 0.01, "How rough the Iris blades are; 0.2 as in Blender"),
      bladeBump: slider(
        0,
        0,
        2,
        0.05,
        "Strength of the rock relief on the Iris blades; 0 as in Blender",
      ),
    },
    { collapsed: true },
  )
}

export type PlungerMachineTuning = ReturnType<typeof usePlungerMachineTuning>
