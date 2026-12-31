import { useFrame, useThree } from "@react-three/fiber"
import { useEffect } from "react"
import { loading } from "@/loading/loading"
import { settings } from "@/options/settings"
import { gpuFinished, gpuOf } from "@/render/gpu"
import { isTouchDevice } from "@/touch/touchDevice"
import { holdFrames } from "@/world/useFramePacing"
import { isAutomatic, setFittedLevel } from "./automaticGraphics"
import { endFit, isFitting, startFit, typicalCostWith } from "./graphicsFit"
import { type FrameCost, levelAffordedAt } from "./graphicsLevels"
import { type FittedOn, keepFit, keptLevel } from "./keptFit"

const FIRST_IN_FRAME = -1000

export function useGraphicsFit() {
  const renderer = useThree((state) => state.gl)

  useEffect(() => {
    if (isTouchDevice()) return
    const kept = keptLevel(fittedOn(renderer))
    if (kept === null) startFit()
    else setFittedLevel(kept)
    return () => {
      endFit()
      holdFrames(false)
    }
  }, [renderer])

  useFrame(() => {
    if (!isFitting() || !showsWholeScene()) return
    if (!isAutomatic(settings())) {
      endFit()
      return
    }
    void costOfThisFrame(renderer).then((cost) => {
      const typical = typicalCostWith(cost)
      if (!typical) return
      const level = levelAffordedAt(typical)
      setFittedLevel(level)
      keepFit(level, fittedOn(renderer))
      endFit()
    })
  }, FIRST_IN_FRAME)
}

async function costOfThisFrame(renderer: unknown): Promise<FrameCost> {
  const start = performance.now()
  holdFrames(true)
  await restOfFrame()
  const drawn = performance.now()
  try {
    await gpuFinished(renderer)
  } finally {
    holdFrames(false)
  }
  return { processor: drawn - start, graphicsCard: performance.now() - drawn }
}

function restOfFrame() {
  return Promise.resolve()
}

function showsWholeScene() {
  return loading.stage === "warming" || loading.stage === "ready"
}

function fittedOn(renderer: unknown): FittedOn {
  const { backend, vendor, architecture } = gpuOf(renderer)
  const { innerWidth, innerHeight, devicePixelRatio } = window
  return {
    gpu: [backend, vendor, architecture].join(" "),
    pixels: Math.round(innerWidth * innerHeight * devicePixelRatio ** 2),
  }
}
