import { useEffect, useState } from "react"
import { useInputDevice } from "@/input/inputDevice"
import { Snowfall } from "@/ui/Snowfall"
import type { SceneAsset } from "./downloads"
import "./loading.css"
import { SnowGlobe } from "./SnowGlobe"
import { useLoadingProgress } from "./useLoadingProgress"

type LoadingScreenProps = { assets: readonly SceneAsset[]; onArrive: () => void }

type Stage = "loading" | "diving" | "clearing" | "gone"

const MILLISECONDS = 1000

const DIVE_SECONDS = 1.25

const CLEAR_SECONDS = 1.1

export function LoadingScreen({ assets, onArrive }: LoadingScreenProps) {
  const { screen, percent, ready } = useLoadingProgress(assets)
  const stage = useDive(ready, onArrive)
  const shakes = useInputDevice() === "touch" ? "Tap the globe" : "Shake the globe"
  if (stage === "gone") return null

  return (
    <div ref={screen} className="ui loading-screen" data-stage={stage}>
      {stage !== "clearing" && (
        <div className="loading-night">
          <Snowfall />
          <div className="garland" />
          <div className="loading-hills" />
          <div className="loading-middle">
            <SnowGlobe stirs={stage === "loading"} />
            <div className="loading-progress" role="progressbar" aria-label="Loading">
              <div className="candy-bar">
                <div className="candy-bar-fill" />
              </div>
              <p className="loading-caption">
                <span ref={percent} className="loading-percent">
                  0%
                </span>
                <span>{shakes}</span>
              </p>
            </div>
          </div>
        </div>
      )}
      <div className="loading-white" />
    </div>
  )
}

function useDive(ready: boolean, onArrive: () => void) {
  const [stage, setStage] = useState<Stage>("loading")

  useEffect(() => {
    if (!ready) return
    setStage("diving")
    const arrive = window.setTimeout(() => {
      onArrive()
      setStage("clearing")
    }, DIVE_SECONDS * MILLISECONDS)
    const leave = window.setTimeout(
      () => setStage("gone"),
      (DIVE_SECONDS + CLEAR_SECONDS) * MILLISECONDS,
    )
    return () => {
      window.clearTimeout(arrive)
      window.clearTimeout(leave)
    }
  }, [ready, onArrive])

  return stage
}
