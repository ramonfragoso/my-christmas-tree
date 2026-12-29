import { folder } from "leva"
import { slider } from "@/debug/slider"
import { leaveUnsaved } from "@/tuning/unsavedTuning"
import { useTuningControls } from "@/tuning/useTuningControls"

leaveUnsaved("Touch.showOnComputer")

export function useTouchTuning() {
  return useTuningControls(
    "Touch",
    {
      showOnComputer: {
        value: false,
        label: "show on computer",
        hint: "Draws every touch control on a computer too, in a frame as big as a phone, to size and place them; never saved",
      },
      Screen: folder(
        {
          sharpness: slider(
            1.5,
            0.5,
            3,
            0.05,
            "Most pixels drawn per screen pixel on a phone; lower runs faster and looks softer",
          ),
          lowersSharpness: {
            value: true,
            hint: "Draws fewer pixels by itself when frames come too slowly and that helps",
          },
          phoneShadows: {
            value: false,
            hint: "Real shadows on phones, the most expensive thing to draw; the Blob Shadow always stays",
          },
          phoneEffects: {
            value: false,
            hint: "Bloom and Ambient Occlusion on phones, when they are on in their own folders",
          },
        },
        { collapsed: true },
      ),
      Look: folder(
        {
          lookSensitivity: slider(
            0.0065,
            0.001,
            0.02,
            0.0001,
            "Radians the camera turns per pixel a finger drags; at 0.0065 about 480 pixels turn it half way around",
          ),
          aimLookSensitivity: slider(
            0.003,
            0.0005,
            0.01,
            0.0001,
            "Radians per pixel dragged while aiming",
          ),
          upwardShare: slider(
            0.7,
            0.1,
            1.5,
            0.01,
            "How far a drag up or down turns the camera, as a share of the same drag sideways",
          ),
          dragThatLooks: slider(
            10,
            0,
            60,
            1,
            "Pixels a finger slides on a held button before it starts turning the camera",
          ),
        },
        { collapsed: true },
      ),
      Stick: folder(
        {
          stickFloats: {
            value: true,
            hint: "On, the stick appears under the thumb wherever it lands on its side; off, it stays in its corner",
          },
          stickFollows: {
            value: true,
            hint: "The stick is pulled along when the thumb goes past its edge, so turning back is quick",
          },
          stickRadius: slider(60, 30, 120, 1, "Pixels from the middle of the stick to its edge"),
          knobSize: slider(56, 20, 120, 1, "Pixels across the knob"),
          stickLeft: slider(40, 0, 300, 1, "Pixels from the left edge while nothing touches it"),
          stickBottom: slider(
            32,
            0,
            300,
            1,
            "Pixels from the bottom edge while nothing touches it",
          ),
          stickSide: slider(
            0.42,
            0.2,
            0.7,
            0.01,
            "Share of the screen, from the left, where a thumb moves the stick; the rest turns the camera",
          ),
          deadZone: slider(
            0.12,
            0,
            0.5,
            0.01,
            "Share of the radius the thumb moves before the Player Walks",
          ),
          fullTiltAt: slider(
            0.8,
            0.3,
            1,
            0.01,
            "Share of the radius at which the Player already runs at full speed",
          ),
        },
        { collapsed: true },
      ),
      Buttons: folder(
        {
          buttonScale: slider(1, 0.5, 2, 0.01, "Sizes every button and its distance to the corner"),
          buttonOpacity: slider(0.9, 0.1, 1, 0.01, "How solid the stick and the buttons look"),
          buzzes: { value: true, hint: "Short vibration on a press and on a Ledge Grab (Android)" },
          aimLingers: slider(
            0.35,
            0,
            1.5,
            0.01,
            "Seconds the camera stays over the shoulder after a Throw",
          ),
          Jump: folder(placed("jump", 88, 28, 24), { collapsed: true }),
          Interact: folder(placed("interact", 72, 32, 128), { collapsed: true }),
          Throw: folder(placed("throw", 80, 140, 28), { collapsed: true }),
          Aim: folder(placed("aim", 56, 132, 132), { collapsed: true }),
          Cancel: folder(placed("cancel", 64, 32, 216), { collapsed: true }),
        },
        { collapsed: true },
      ),
    },
    { collapsed: true },
  )
}

export type TouchTuning = ReturnType<typeof useTouchTuning>

export type PlacedButton = "jump" | "interact" | "throw" | "aim" | "cancel"

type Slider = ReturnType<typeof slider>

type Placed<Name extends string> = Record<`${Name}Size` | `${Name}Right` | `${Name}Bottom`, Slider>

function placed<Name extends PlacedButton>(
  name: Name,
  size: number,
  right: number,
  bottom: number,
) {
  return {
    [`${name}Size`]: { ...slider(size, 32, 200, 1, "Pixels across"), label: "size" },
    [`${name}Right`]: { ...slider(right, 0, 600, 1, "Pixels from the right edge"), label: "right" },
    [`${name}Bottom`]: {
      ...slider(bottom, 0, 500, 1, "Pixels from the bottom edge"),
      label: "bottom",
    },
  } as unknown as Placed<Name>
}
