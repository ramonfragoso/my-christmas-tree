import { slider } from "@/debug/slider"
import type { SoundVariation } from "./variedSound"

const MAX_VOLUME = 2

const MAX_PITCH = 12

const PITCH_STEP = 0.1

const SHARE_STEP = 0.01

export type PlainSound = { volume: number; pitch: number; muffle: number }

export function plainSliders({ volume, pitch, muffle }: PlainSound, what: string) {
  return {
    volume: slider(
      volume,
      0,
      MAX_VOLUME,
      SHARE_STEP,
      `Loudness of ${what}; 1 is the game's mix, 0 silent`,
    ),
    pitch: slider(
      pitch,
      -MAX_PITCH,
      MAX_PITCH,
      PITCH_STEP,
      `Pitch of ${what}, in semitones (12 is an octave); 0 is as recorded`,
    ),
    muffle: slider(
      muffle,
      0,
      1,
      SHARE_STEP,
      `Cuts the high frequencies of ${what}, as if heard through a blanket; 0 is as recorded`,
    ),
  }
}

export function variedSliders(defaults: SoundVariation, what: string) {
  return {
    ...plainSliders(defaults, what),
    volumeVariation: slider(
      defaults.volumeVariation,
      0,
      1,
      SHARE_STEP,
      `Random loudness change every time, as a share (0.2 is 80 % to 120 %); 0 never varies`,
    ),
    pitchVariation: slider(
      defaults.pitchVariation,
      0,
      MAX_PITCH / 2,
      PITCH_STEP,
      "Random pitch change every time, up or down, in semitones; 0 never varies",
    ),
    muffleVariation: slider(
      defaults.muffleVariation,
      0,
      0.5,
      SHARE_STEP,
      "Random change of muffle every time, up or down; 0 never varies",
    ),
  }
}
