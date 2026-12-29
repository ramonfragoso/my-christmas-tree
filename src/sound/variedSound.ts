import { MathUtils } from "three"
import { playSound } from "./playSound"
import { randomSpread, toneOf } from "./shaping"
import type { SoundEmitter } from "./soundEmitter"
import type { SoundName } from "./sounds"

export type SoundVariation = {
  volume: number
  volumeVariation: number
  pitch: number
  pitchVariation: number
  muffle: number
  muffleVariation: number
}

export type PlayedAs = { volume?: number; pitch?: number; from?: SoundEmitter | null }

export function playVaried(
  name: SoundName,
  variation: SoundVariation,
  { volume = 1, pitch = 0, from = null }: PlayedAs = {},
) {
  const muffle = MathUtils.clamp(variation.muffle + randomSpread(variation.muffleVariation), 0, 1)
  return playSound(name, {
    from,
    volume: volume * variation.volume * Math.max(0, 1 + randomSpread(variation.volumeVariation)),
    pitch: pitch + variation.pitch + randomSpread(variation.pitchVariation),
    tone: toneOf(muffle),
  })
}
