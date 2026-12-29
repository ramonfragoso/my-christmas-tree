import { useFrame } from "@react-three/fiber"
import { useEffect, useRef } from "react"
import { loadingDone } from "@/loading/loading"
import {
  canLowerResolution,
  lowerResolution,
  raiseResolution,
  restoreResolution,
  setSharpness,
} from "@/world/canvasResolution"
import { useTouchTuning } from "./useTouchTuning"

const WATCHED_FRAMES = 90

const SETTLING_FRAMES = 60

const SLOW_FRAME_MILLISECONDS = 20

const WORTHWHILE_GAIN = 0.92

type Watch = {
  last: number
  settling: number
  frames: number[]
  before: number | null
  done: boolean
}

export function useSteadyFrames() {
  const { sharpness, lowersSharpness } = useTouchTuning()
  const watch = useRef<Watch>(startWatch(lowersSharpness))

  useEffect(() => {
    setSharpness(sharpness)
    restoreResolution()
    watch.current = startWatch(lowersSharpness)
  }, [sharpness, lowersSharpness])

  useFrame(() => {
    const current = watch.current
    const now = performance.now()
    const elapsed = now - current.last
    current.last = now
    if (current.done || !loadingDone()) return
    if (current.settling > 0) {
      current.settling -= 1
      return
    }
    current.frames.push(elapsed)
    if (current.frames.length === WATCHED_FRAMES) judge(current)
  })
}

function startWatch(watching: boolean): Watch {
  return {
    last: 0,
    settling: SETTLING_FRAMES,
    frames: [],
    before: null,
    done: !watching,
  }
}

function judge(watch: Watch) {
  const typical = watch.frames.sort((a, b) => a - b)[WATCHED_FRAMES >> 1]
  watch.frames = []
  if (watch.before !== null && typical > watch.before * WORTHWHILE_GAIN) {
    raiseResolution()
    watch.done = true
    return
  }
  watch.before = null
  if (typical <= SLOW_FRAME_MILLISECONDS) return
  if (!canLowerResolution()) {
    watch.done = true
    return
  }
  watch.before = typical
  watch.settling = SETTLING_FRAMES
  lowerResolution()
}
