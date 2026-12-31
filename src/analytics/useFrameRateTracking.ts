import { useFrame, useThree } from "@react-three/fiber"
import { useEffect, useRef } from "react"
import { isPlaying } from "@/gameFlow/gameFlow"
import { graphicsInUse, isAutomatic } from "@/autoGraphics/automaticGraphics"
import { settings } from "@/options/settings"
import { gpuOf } from "@/render/gpu"
import type { JournalProperties } from "./journalEntries"
import { sendBeforeLeaving } from "./journal"
import { MILLISECONDS, rounded } from "./measures"
import { playRecord, trackPlay } from "./playRecord"

const FIRST_SAMPLE_SECONDS = 15

const SAMPLE_SECONDS = 60

const SHORTEST_SAMPLE_SECONDS = 5

const SLOW_FRAME = MILLISECONDS / 30

const SLOWEST_HUNDREDTH = 0.99

type Sample = {
  last: number | null
  frames: number[]
  elapsed: number
  wanted: number
}

type MeasuredRenderer = { domElement: HTMLCanvasElement }

export function useFrameRateTracking() {
  const renderer = useThree((state) => state.gl) as unknown as MeasuredRenderer
  const sample = useRef<Sample>(newSample(FIRST_SAMPLE_SECONDS))

  useEffect(() => {
    const leave = () => {
      sample.current.last = null
      if (document.visibilityState !== "hidden") return
      finish(sample.current, SHORTEST_SAMPLE_SECONDS, renderer)
      sample.current = newSample(SAMPLE_SECONDS)
      sendBeforeLeaving()
    }
    document.addEventListener("visibilitychange", leave)
    return () => document.removeEventListener("visibilitychange", leave)
  }, [renderer])

  useFrame(() => {
    const record = playRecord()
    const current = sample.current
    if (!record || !isPlaying()) {
      current.last = null
      return
    }
    const now = performance.now()
    if (current.last !== null) {
      current.frames.push(now - current.last)
      current.elapsed += now - current.last
      record.seconds += (now - current.last) / MILLISECONDS
    }
    current.last = now
    if (current.elapsed < current.wanted * MILLISECONDS) return
    finish(current, current.wanted, renderer)
    sample.current = { ...newSample(SAMPLE_SECONDS), last: performance.now() }
  })
}

function newSample(wanted: number): Sample {
  return {
    last: null,
    frames: [],
    elapsed: 0,
    wanted,
  }
}

function finish({ frames, elapsed }: Sample, shortest: number, renderer: MeasuredRenderer) {
  if (elapsed < shortest * MILLISECONDS) return
  const sorted = frames.sort((a, b) => a - b)
  const slowest = sorted[Math.floor((sorted.length - 1) * SLOWEST_HUNDREDTH)]
  trackPlay("performance", {
    fps: rounded((sorted.length / elapsed) * MILLISECONDS),
    slowestFps: rounded(MILLISECONDS / slowest),
    slowFramePercent: rounded(
      (sorted.filter((frame) => frame > SLOW_FRAME).length / sorted.length) * 100,
    ),
    sampleSeconds: rounded(elapsed / MILLISECONDS),
    ...graphics(renderer),
  })
}

function graphics(renderer: MeasuredRenderer): JournalProperties {
  const { backend, vendor, architecture } = gpuOf(renderer)
  return {
    backend,
    gpuVendor: vendor,
    gpuArchitecture: architecture,
    pixelRatio: rounded(window.devicePixelRatio),
    canvasWidth: renderer.domElement.width,
    canvasHeight: renderer.domElement.height,
    automaticGraphics: isAutomatic(settings()),
    ...graphicsInUse(),
  }
}
