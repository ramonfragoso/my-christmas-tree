import { type RefObject, useEffect } from "react"
import { songAnalyser } from "./songPlayback"

export const BAR_COUNT = 14

const LOWEST_HERTZ = 50

const HIGHEST_HERTZ = 12000

const FULL_BASS_DB = -25

const TREBLE_FALL_DB_PER_BAR = 3

const RANGE_DB = 32

const SHORTEST_BAR = 0.06

const CONTRAST = 1.4

export function useMusicBars(bars: RefObject<HTMLElement | null>) {
  useEffect(() => {
    let frame = 0
    let levels = new Float32Array(0)

    function draw() {
      frame = requestAnimationFrame(draw)
      const analyser = songAnalyser()
      if (!analyser || !bars.current) return
      if (levels.length !== analyser.frequencyBinCount) {
        levels = new Float32Array(analyser.frequencyBinCount)
      }
      analyser.getFloatFrequencyData(levels)
      const hertzPerLevel = analyser.context.sampleRate / analyser.fftSize
      for (let bar = 0; bar < BAR_COUNT; bar++) {
        const height = heightOf(levels, bar, hertzPerLevel)
        const element = bars.current.children[bar] as HTMLElement
        element.style.transform = `scaleY(${height.toFixed(3)})`
      }
    }

    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [bars])
}

function heightOf(levels: Float32Array, bar: number, hertzPerLevel: number) {
  const first = Math.floor(edgeOf(bar) / hertzPerLevel)
  const last = Math.max(Math.floor(edgeOf(bar + 1) / hertzPerLevel), first + 1)
  let sum = 0
  for (let at = first; at < last; at++) sum += levels[at]
  const fullDb = FULL_BASS_DB - TREBLE_FALL_DB_PER_BAR * bar
  const level = Math.max(1 + (sum / (last - first) - fullDb) / RANGE_DB, 0)
  return Math.min(Math.max(level ** CONTRAST, SHORTEST_BAR), 1)
}

function edgeOf(bar: number) {
  return LOWEST_HERTZ * (HIGHEST_HERTZ / LOWEST_HERTZ) ** (bar / BAR_COUNT)
}
