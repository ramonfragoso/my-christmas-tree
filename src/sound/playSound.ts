import { type AudioEngine, audioEngine, bufferOf } from "./audioEngine"
import { reversedOf } from "./reversed"
import { createTone, OPEN_TONE, rateOf, toneOf } from "./shaping"
import type { SoundEmitter } from "./soundEmitter"
import { SOUNDS, type SoundName } from "./sounds"
import { stretchedTo } from "./stretch"

export type PlayOptions = {
  from?: SoundEmitter | null
  volume?: number
  pitch?: number
  tone?: number
  forInterface?: boolean
}

export type LastingOptions = {
  volume: number
  pitch: number
  muffle: number
  from?: SoundEmitter | null
  reversed?: boolean
}

export type PlayingSound = { stop: () => void }

const FADE_OUT_SECONDS = 0.03

export function playSound(name: SoundName, options: PlayOptions = {}) {
  const engine = audioEngine()
  const buffer = bufferOf(name)
  return engine && buffer ? start(engine, name, buffer, options) : null
}

export function playSoundLasting(
  name: SoundName,
  seconds: number,
  { volume, pitch, muffle, from, reversed = false }: LastingOptions,
) {
  const engine = audioEngine()
  const buffer = bufferOf(name)
  if (!engine || !buffer) return null
  const { context } = engine
  const directed = reversed ? reversedOf(context, buffer) : buffer
  const stretched = stretchedTo(context, directed, seconds * rateOf(pitch))
  return start(engine, name, stretched, {
    from,
    volume,
    pitch,
    tone: toneOf(muffle),
  })
}

export function prepareSoundLasting(
  name: SoundName,
  seconds: number,
  pitch: number,
  reversed = false,
) {
  const engine = audioEngine()
  const buffer = bufferOf(name)
  if (!engine || !buffer) return
  const { context } = engine
  const directed = reversed ? reversedOf(context, buffer) : buffer
  stretchedTo(context, directed, seconds * rateOf(pitch))
}

function start(
  { context, master, interface: interfaceBus }: AudioEngine,
  name: SoundName,
  buffer: AudioBuffer,
  { from = null, volume = 1, pitch = 0, tone = OPEN_TONE, forInterface = false }: PlayOptions,
): PlayingSound {
  const source = new AudioBufferSourceNode(context, { buffer, playbackRate: rateOf(pitch) })
  const filter = createTone(context, tone)
  const gain = new GainNode(context, { gain: volume * SOUNDS[name].volume })
  source
    .connect(filter)
    .connect(gain)
    .connect(from ? from.input : forInterface ? interfaceBus : master)
  source.onended = () => {
    filter.disconnect()
    gain.disconnect()
  }
  source.start()
  return { stop: () => fadeOutNow(context, source, gain) }
}

function fadeOutNow(context: AudioContext, source: AudioBufferSourceNode, gain: GainNode) {
  const now = context.currentTime
  gain.gain.cancelScheduledValues(now)
  gain.gain.setValueAtTime(gain.gain.value, now)
  gain.gain.linearRampToValueAtTime(0, now + FADE_OUT_SECONDS)
  source.stop(now + FADE_OUT_SECONDS)
}
