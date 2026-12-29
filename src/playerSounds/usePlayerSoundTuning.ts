import { slider } from "@/debug/slider"
import { plainSliders, variedSliders } from "@/sound/soundSliders"
import { useTuningControls } from "@/tuning/useTuningControls"

const COLLAPSED = { collapsed: true }

const AS_RECORDED = { volume: 1, pitch: 0, muffle: 0 }

export function usePlayerSoundTuning() {
  const step = useTuningControls(
    "Sound.Step",
    {
      ...variedSliders(
        {
          ...AS_RECORDED,
          muffle: 0.1,
          volumeVariation: 0.2,
          pitchVariation: 1.5,
          muffleVariation: 0.1,
        },
        "every Step",
      ),
      slowVolume: slider(
        0.35,
        0,
        1,
        0.01,
        "Loudness of a Step at the slowest Walk, as a share of one at top speed",
      ),
    },
    COLLAPSED,
  )
  const jump = useTuningControls(
    "Sound.Jump",
    variedSliders(
      {
        ...AS_RECORDED,
        volumeVariation: 0.15,
        pitchVariation: 1.5,
        muffleVariation: 0.08,
      },
      "the swish of a Jump",
    ),
    COLLAPSED,
  )
  const landing = useTuningControls(
    "Sound.Landing",
    {
      ...variedSliders(
        {
          ...AS_RECORDED,
          volumeVariation: 0.1,
          pitchVariation: 1,
          muffleVariation: 0.08,
        },
        "a Landing",
      ),
      weakestVolume: slider(
        0.25,
        0,
        1,
        0.01,
        "Loudness of the smallest Landing, as a share of the hardest",
      ),
      hardPitch: slider(
        -2,
        -12,
        12,
        0.1,
        "Semitones added to the hardest Landing, less for softer ones; below 0 makes a big drop sound heavier",
      ),
    },
    COLLAPSED,
  )
  const ledgeGrab = useTuningControls(
    "Sound.Ledge Grab",
    variedSliders(
      {
        ...AS_RECORDED,
        volumeVariation: 0.15,
        pitchVariation: 1.5,
        muffleVariation: 0.08,
      },
      "a Ledge Grab",
    ),
    COLLAPSED,
  )
  const grab = useTuningControls(
    "Sound.Grab",
    variedSliders(
      {
        ...AS_RECORDED,
        volumeVariation: 0.05,
        pitchVariation: 0.5,
        muffleVariation: 0,
      },
      "a Grab",
    ),
    COLLAPSED,
  )
  const charge = useTuningControls(
    "Sound.Charge",
    plainSliders(AS_RECORDED, "the Charge"),
    COLLAPSED,
  )
  const thrown = useTuningControls(
    "Sound.Throw",
    {
      ...plainSliders(AS_RECORDED, "a Throw at full Charge"),
      tapVolume: slider(
        0.7,
        0,
        1,
        0.01,
        "Loudness of a tapped Throw, as a share of one at full Charge",
      ),
      tapDuration: slider(
        0.45,
        0.1,
        3,
        0.01,
        "Seconds the sound of a tapped Throw lasts; the Charge blends to fullDuration, without changing the pitch",
      ),
      fullDuration: slider(
        0.9,
        0.1,
        3,
        0.01,
        "Seconds the sound of a Throw at full Charge lasts, without changing the pitch",
      ),
    },
    COLLAPSED,
  )
  return {
    step,
    jump,
    landing,
    ledgeGrab,
    grab,
    charge,
    thrown,
  }
}
