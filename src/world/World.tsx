import { Environment } from "@react-three/drei"
import type { Vector3Tuple } from "three"
import { TreeCamera } from "@/camera/TreeCamera"
import { GpuTime } from "@/debug/GpuTime"
import { Lights } from "@/lights/Lights"
import { LoadingBoundary } from "@/loading/LoadingBoundary"
import { WarmUp } from "@/loading/WarmUp"
import { PostProcessing } from "@/postprocessing/PostProcessing"
import { Room } from "@/room/Room"
import { Star } from "@/stars/Star"
import { Tree } from "@/tree/Tree"
import { useTuningPersistence } from "@/tuning/useTuningPersistence"
import { PIXEL_RATIO, SOFT_SHADOWS } from "./canvasSettings"
import { NoGraphicsMessage } from "./NoGraphicsMessage"
import { TuningPanel } from "./TuningPanel"
import { WebGPUCanvas } from "./WebGPUCanvas"

const INITIAL_CAMERA_POSITION: Vector3Tuple = [5, 5, 5]

const INITIAL_CAMERA = {
  position: INITIAL_CAMERA_POSITION,
  fov: 45,
  near: 0.1,
  far: 500,
}

const NIGHT_SKY = "night"

export function World() {
  return (
    <>
      <TuningPanel />
      <WebGPUCanvas
        shadows={SOFT_SHADOWS}
        dpr={PIXEL_RATIO}
        camera={INITIAL_CAMERA}
        fallback={<NoGraphicsMessage />}
      >
        <LoadingBoundary>
          <Scene />
        </LoadingBoundary>
      </WebGPUCanvas>
    </>
  )
}

function Scene() {
  useTuningPersistence()

  return (
    <>
      <Environment preset={NIGHT_SKY} />
      <Lights />
      <TreeCamera />
      <Tree />
      <Star />
      <Room />
      <PostProcessing />
      <WarmUp />
      <GpuTime />
    </>
  )
}
