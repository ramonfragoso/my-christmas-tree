import { eventChannel } from "@/events/eventChannel"
import { type AudioEngine, audioEngine, unlockAudio } from "@/sound/audioEngine"

type Line = { element: HTMLAudioElement; fade: GainNode; analyser: AnalyserNode }

const ANALYSED_SAMPLES = 2048

const SMOOTHING = 0.78

const MILLISECONDS = 1000

const GESTURES = ["pointerup", "keydown", "touchend"] as const

const GESTURE_NEEDED = "NotAllowedError"

export const songEnded = eventChannel<void>()

export const songStopped = eventChannel<void>()

const playback = {
  line: null as Line | null,
  url: "",
  wanted: false,
  fadeInSeconds: 0,
  pausing: 0,
}

export function chooseSong(url: string) {
  if (playback.url === url) return
  playback.url = url
  if (playback.line) playback.line.element.src = url
}

export function startSongAgain() {
  if (playback.line) playback.line.element.currentTime = 0
}

export function songSeconds() {
  return playback.line?.element.currentTime ?? 0
}

export function songAnalyser() {
  return playback.line?.analyser ?? null
}

export function playSong(fadeInSeconds: number) {
  playback.wanted = true
  playback.fadeInSeconds = fadeInSeconds
  window.clearTimeout(playback.pausing)
  start()
}

export function pauseSong(fadeOutSeconds: number) {
  playback.wanted = false
  window.clearTimeout(playback.pausing)
  forgetGesture()
  const { line } = playback
  if (!line) return
  fadeTo(line, 0, fadeOutSeconds)
  playback.pausing = window.setTimeout(() => line.element.pause(), fadeOutSeconds * MILLISECONDS)
}

function start() {
  forgetGesture()
  if (!playback.wanted) return
  const engine = audioEngine()
  if (!engine) return waitForGesture()
  playback.line ??= createLine(engine)
  const { line } = playback
  if (line.element.paused) line.fade.gain.value = 0
  line.element.play().then(
    () => {
      if (playback.wanted) fadeTo(line, 1, playback.fadeInSeconds)
    },
    (error: DOMException) => {
      if (error.name === GESTURE_NEEDED) waitForGesture()
    },
  )
}

function createLine({ context, music }: AudioEngine): Line {
  const element = new Audio()
  element.src = playback.url
  const source = new MediaElementAudioSourceNode(context, { mediaElement: element })
  const fade = new GainNode(context, { gain: 0 })
  const analyser = new AnalyserNode(context, {
    fftSize: ANALYSED_SAMPLES,
    smoothingTimeConstant: SMOOTHING,
  })
  source.connect(fade).connect(analyser).connect(music)
  element.addEventListener("ended", () => songEnded.emit())
  element.addEventListener("pause", () => {
    if (playback.wanted && !element.ended && !document.hidden) songStopped.emit()
  })
  element.addEventListener("error", () => {
    // eslint-disable-next-line no-console
    console.warn(`Song ${playback.url} did not play: ${element.error?.message}`)
    if (playback.wanted) songStopped.emit()
  })
  return { element, fade, analyser }
}

function fadeTo({ fade }: Line, level: number, seconds: number) {
  const now = fade.context.currentTime
  const { gain } = fade
  const from = gain.value
  gain.cancelScheduledValues(now)
  gain.setValueAtTime(from, now)
  gain.linearRampToValueAtTime(level, now + seconds)
}

function startOnGesture() {
  void unlockAudio().then(start)
}

function waitForGesture() {
  for (const gesture of GESTURES) window.addEventListener(gesture, startOnGesture)
}

function forgetGesture() {
  for (const gesture of GESTURES) window.removeEventListener(gesture, startOnGesture)
}
