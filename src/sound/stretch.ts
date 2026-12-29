const WINDOW_SECONDS = 0.04

const SEARCH_SECONDS = 0.01

const OVERLAPS = 2

const COMPARE_EVERY = 8

const SILENT_ENERGY = 1e-6

const SAME_LENGTH = 0.005

const LENGTH_STEP_SECONDS = 0.01

const MOST_KEPT_LENGTHS = 24

const stretchedBuffers = new WeakMap<AudioBuffer, Map<number, AudioBuffer>>()

export function stretchedTo(context: BaseAudioContext, buffer: AudioBuffer, seconds: number) {
  const length = Math.max(Math.round(seconds / LENGTH_STEP_SECONDS), 1)
  if (Math.abs(length * LENGTH_STEP_SECONDS - buffer.duration) < SAME_LENGTH) return buffer
  const kept = stretchedBuffers.get(buffer) ?? new Map<number, AudioBuffer>()
  stretchedBuffers.set(buffer, kept)
  const existing = kept.get(length)
  if (existing) return existing
  if (kept.size >= MOST_KEPT_LENGTHS) kept.clear()
  const stretched = stretch(context, buffer, length * LENGTH_STEP_SECONDS)
  kept.set(length, stretched)
  return stretched
}

function stretch(context: BaseAudioContext, buffer: AudioBuffer, seconds: number) {
  const { sampleRate, numberOfChannels } = buffer
  const channels = Array.from({ length: numberOfChannels }, (_, channel) =>
    buffer.getChannelData(channel),
  )
  const outputs = overlapGrains(channels, Math.round(seconds * sampleRate), sampleRate)
  const stretched = context.createBuffer(numberOfChannels, outputs[0].length, sampleRate)
  outputs.forEach((output, channel) => stretched.copyToChannel(output, channel))
  return stretched
}

export function overlapGrains(
  channels: readonly Float32Array[],
  length: number,
  sampleRate: number,
) {
  const hop = Math.round((WINDOW_SECONDS * sampleRate) / OVERLAPS)
  const size = hop * OVERLAPS
  const search = Math.round(SEARCH_SECONDS * sampleRate)
  const speed = channels[0].length / length
  const outputs = channels.map(() => new Float32Array(length))
  const window = Float32Array.from(
    { length: size },
    (_, index) => 0.5 - 0.5 * Math.cos((2 * Math.PI * index) / size),
  )
  let previous = -hop
  for (let at = -hop; at < length; at += hop) {
    const wanted = Math.round(at * speed)
    const from = at < 0 ? wanted : bestMatch(channels[0], wanted, previous + hop, search, hop)
    channels.forEach((input, channel) => addGrain(outputs[channel], at, input, from, window))
    previous = from
  }
  return outputs
}

function bestMatch(
  input: Float32Array,
  wanted: number,
  natural: number,
  search: number,
  length: number,
) {
  let best = wanted
  let bestLikeness = -Infinity
  for (let shift = -search; shift <= search; shift += COMPARE_EVERY) {
    const likeness = likenessOf(input, wanted + shift, natural, length)
    if (likeness <= bestLikeness) continue
    bestLikeness = likeness
    best = wanted + shift
  }
  return best
}

function likenessOf(input: Float32Array, from: number, other: number, length: number) {
  const first = Math.max(0, -from, -other)
  const last = Math.min(length, input.length - from, input.length - other)
  let product = 0
  let energy = SILENT_ENERGY
  for (let index = first; index < last; index += COMPARE_EVERY) {
    const sample = input[from + index]
    product += sample * input[other + index]
    energy += sample * sample
  }
  return product / Math.sqrt(energy)
}

function addGrain(
  output: Float32Array,
  at: number,
  input: Float32Array,
  from: number,
  window: Float32Array,
) {
  const first = Math.max(0, -at, -from)
  const last = Math.min(window.length, output.length - at, input.length - from)
  for (let index = first; index < last; index++) {
    output[at + index] += input[from + index] * window[index]
  }
}
