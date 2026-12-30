import { useCallback, useEffect, useRef, useState } from "react"
import { downloadSceneAssets, type SceneAsset } from "./downloads"
import { loadedShare, loadingDone, loadingFinished } from "./loading"

const CATCH_UP_RATE = 6

const SNAP_DISTANCE = 0.002

const PERCENT = 100

const MILLISECONDS = 1000

const PAUSE_AT_FULL_SECONDS = 0.3

export function useLoadingScreen(assets: readonly SceneAsset[]) {
  const percent = useRef<HTMLParagraphElement>(null)
  const fill = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const dismiss = useCallback(() => setDismissed(true), [])

  useEffect(() => downloadSceneAssets(assets), [assets])

  useEffect(() => {
    let frame = 0
    let shown = 0
    let shownPercent = -1
    let last = performance.now()
    let fullSince: number | null = null
    const draw = (now: number) => {
      const delta = (now - last) / MILLISECONDS
      last = now
      shown = approach(shown, loadingDone() ? 1 : loadedShare(), delta)
      const shownNow = Math.floor(shown * PERCENT)
      if (shownNow !== shownPercent) {
        shownPercent = shownNow
        if (percent.current) percent.current.textContent = `${shownNow}%`
        if (fill.current) fill.current.style.width = `${shownNow}%`
      }
      if (shown === 1) fullSince ??= now
      if (fullSince !== null && now - fullSince >= PAUSE_AT_FULL_SECONDS * MILLISECONDS) {
        setReady(true)
        loadingFinished.emit()
        return
      }
      frame = window.requestAnimationFrame(draw)
    }
    frame = window.requestAnimationFrame(draw)
    return () => window.cancelAnimationFrame(frame)
  }, [])

  return {
    percent,
    fill,
    ready,
    dismissed,
    dismiss,
  }
}

function approach(shown: number, target: number, delta: number) {
  const eased = shown + (target - shown) * (1 - Math.exp(-CATCH_UP_RATE * delta))
  const next = target - eased < SNAP_DISTANCE ? target : eased
  return Math.max(shown, next)
}
