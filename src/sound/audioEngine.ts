import { downloadedBody } from "@/loading/downloads"
import { SOUNDS, type SoundName } from "./sounds"

export type AudioEngine = { context: AudioContext; master: GainNode }

let engine: AudioEngine | null = null

let masterVolume = 1

const fetched = new Map<SoundName, Promise<ArrayBuffer | null>>()

const decoding = new Set<SoundName>()

const decoded = new Map<SoundName, AudioBuffer>()

export function audioEngine() {
  return engine?.context.state === "running" ? engine : null
}

export function unlockAudio() {
  if (!engine) engine = createEngine()
  if (engine.context.state === "suspended") void engine.context.resume()
  for (const name of fetched.keys()) decode(name)
}

export function setMasterVolume(volume: number) {
  masterVolume = volume
  if (engine) engine.master.gain.value = volume
}

export function preloadSounds(names: readonly SoundName[]) {
  for (const name of names) {
    if (!fetched.has(name)) fetched.set(name, fetchSound(name))
    decode(name)
  }
}

export function bufferOf(name: SoundName) {
  return decoded.get(name) ?? null
}

function createEngine(): AudioEngine {
  const context = new AudioContext({ latencyHint: "interactive" })
  const master = new GainNode(context, { gain: masterVolume })
  master.connect(context.destination)
  return { context, master }
}

async function fetchSound(name: SoundName) {
  const { url } = SOUNDS[name]
  const downloaded = await downloadedBody(url)
  if (downloaded) return downloaded
  try {
    const response = await fetch(url)
    if (!response.ok) throw new Error(`${response.status}`)
    return await response.arrayBuffer()
  } catch (error) {
    // eslint-disable-next-line no-console
    console.warn(`Sound "${name}" (${url}) did not load: ${error}`)
    return null
  }
}

function decode(name: SoundName) {
  const data = fetched.get(name)
  if (!engine || !data || decoding.has(name) || decoded.has(name)) return
  decoding.add(name)
  const { context } = engine
  void data
    .then((bytes) => (bytes ? context.decodeAudioData(bytes.slice(0)) : null))
    .then((buffer) => {
      if (buffer) decoded.set(name, buffer)
    })
    // eslint-disable-next-line no-console
    .catch((error) => console.warn(`Sound "${name}" did not decode: ${error}`))
}
