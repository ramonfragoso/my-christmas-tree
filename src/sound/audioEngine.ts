import { downloadedBody } from "@/loading/downloads"
import { SOUNDS, type SoundName } from "./sounds"

export type AudioEngine = {
  context: AudioContext
  master: GainNode
  interface: GainNode
  music: GainNode
}

let engine: AudioEngine | null = null

const volumes = {
  tuned: 1,
  game: 1,
  interface: 1,
  music: 1,
  musicMix: 1,
}

const fetched = new Map<SoundName, Promise<ArrayBuffer | null>>()

const decoding = new Set<SoundName>()

const decoded = new Map<SoundName, AudioBuffer>()

export function audioEngine() {
  return engine?.context.state === "running" ? engine : null
}

export async function unlockAudio() {
  if (!engine) engine = createEngine()
  for (const name of fetched.keys()) decode(name)
  if (engine.context.state === "suspended") await engine.context.resume()
}

export function setMasterVolume(volume: number) {
  volumes.tuned = volume
  applyVolumes()
}

export function setMusicMix(volume: number) {
  volumes.musicMix = volume
  applyVolumes()
}

type ChosenVolumes = Pick<typeof volumes, "game" | "interface" | "music">

export function setChosenVolumes(chosen: ChosenVolumes) {
  Object.assign(volumes, chosen)
  applyVolumes()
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
  const master = new GainNode(context, { gain: gameGain() })
  const forInterface = new GainNode(context, { gain: interfaceGain() })
  const music = new GainNode(context, { gain: musicGain() })
  master.connect(context.destination)
  forInterface.connect(context.destination)
  music.connect(context.destination)
  return {
    context,
    master,
    interface: forInterface,
    music,
  }
}

function applyVolumes() {
  if (!engine) return
  engine.master.gain.value = gameGain()
  engine.interface.gain.value = interfaceGain()
  engine.music.gain.value = musicGain()
}

function gameGain() {
  return volumes.tuned * volumes.game
}

function interfaceGain() {
  return volumes.tuned * volumes.interface
}

function musicGain() {
  return volumes.tuned * volumes.music * volumes.musicMix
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
