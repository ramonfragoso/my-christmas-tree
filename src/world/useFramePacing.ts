import { advance } from "@react-three/fiber"
import { useEffect } from "react"

const MILLISECONDS = 1000

const TARGET_FRAMES_PER_SECOND = 60

const LONGEST_FRAME_SECONDS = 0.1

const MEASURED_REFRESHES = 30

const FIRST_REFRESH_GUESS_MS = MILLISECONDS / TARGET_FRAMES_PER_SECOND

const TARGET_FRAME_MS = MILLISECONDS / TARGET_FRAMES_PER_SECOND

const pace = { held: false }

export function holdFrames(held: boolean) {
  pace.held = held
}

export function useFramePacing() {
  useEffect(() => {
    const refresh = createRefreshMeter()
    let request = 0
    let previousRefreshAt: number | null = null
    let lastFrameAt: number | null = null
    let gameSeconds = 0

    const onRefresh = (timestamp: number) => {
      request = requestAnimationFrame(onRefresh)
      if (previousRefreshAt !== null) refresh.add(timestamp - previousRefreshAt)
      previousRefreshAt = timestamp
      if (pace.held) return
      if (lastFrameAt !== null && !frameIsDue(timestamp - lastFrameAt, refresh.interval())) return
      if (lastFrameAt !== null) {
        gameSeconds += Math.min((timestamp - lastFrameAt) / MILLISECONDS, LONGEST_FRAME_SECONDS)
      }
      lastFrameAt = timestamp
      advance(gameSeconds)
    }

    request = requestAnimationFrame(onRefresh)
    return () => cancelAnimationFrame(request)
  }, [])
}

function frameIsDue(sinceLastFrame: number, refreshInterval: number) {
  const refreshesPerFrame = Math.max(1, Math.round(TARGET_FRAME_MS / refreshInterval))
  const halfRefresh = refreshInterval / 2
  return sinceLastFrame >= refreshesPerFrame * refreshInterval - halfRefresh
}

function createRefreshMeter() {
  const intervals: number[] = []
  const sorted: number[] = []
  let median = FIRST_REFRESH_GUESS_MS
  return {
    add(interval: number) {
      intervals.push(interval)
      if (intervals.length > MEASURED_REFRESHES) intervals.shift()
      sorted.length = 0
      sorted.push(...intervals)
      sorted.sort((a, b) => a - b)
      median = sorted[sorted.length >> 1]
    },
    interval: () => median,
  }
}
