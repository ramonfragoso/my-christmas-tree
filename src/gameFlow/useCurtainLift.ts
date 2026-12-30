import { useFrame } from "@react-three/fiber"
import { useRef } from "react"
import { loading } from "@/loading/loading"
import { curtain, openCurtain } from "./gameFlow"

const SMOOTH_FRAME_SECONDS = 1 / 20

const SMOOTH_FRAMES = 14

const LEAST_SECONDS = 0.5

const LONGEST_SECONDS = 10

export function useCurtainLift() {
  const waited = useRef({ seconds: 0, smoothFrames: 0 })

  useFrame((_, delta) => {
    const progress = waited.current
    if (curtain() !== "shut") {
      progress.seconds = 0
      progress.smoothFrames = 0
      return
    }
    progress.seconds += delta
    const smooth = delta < SMOOTH_FRAME_SECONDS && loading.waitingBoundaries === 0
    progress.smoothFrames = smooth ? progress.smoothFrames + 1 : 0
    const settled = progress.smoothFrames >= SMOOTH_FRAMES && progress.seconds >= LEAST_SECONDS
    if (settled || progress.seconds >= LONGEST_SECONDS) openCurtain()
  })
}
