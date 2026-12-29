import type { Vector3 } from "three"
import type { AudioEngine } from "./audioEngine"

export type EmitterShape = { refDistance: number; rolloff: number; maxDistance: number }

export type SoundEmitter = { input: GainNode; panner: PannerNode }

export function createEmitter({ context, master }: AudioEngine): SoundEmitter {
  const input = new GainNode(context)
  const panner = new PannerNode(context, { panningModel: "HRTF", distanceModel: "inverse" })
  input.connect(panner).connect(master)
  return { input, panner }
}

export function shapeEmitter({ panner }: SoundEmitter, shape: EmitterShape) {
  panner.refDistance = shape.refDistance
  panner.rolloffFactor = shape.rolloff
  panner.maxDistance = shape.maxDistance
}

export function placeEmitter({ panner }: SoundEmitter, at: Vector3) {
  panner.positionX.value = at.x
  panner.positionY.value = at.y
  panner.positionZ.value = at.z
}

export function disposeEmitter({ input, panner }: SoundEmitter) {
  input.disconnect()
  panner.disconnect()
}
