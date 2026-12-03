import { Environment } from "@react-three/drei"
import type { Vector3Tuple } from "three"
import { Physics } from "@react-three/rapier"
import { Balls } from "@/balls/Balls"
import { GpuTime } from "@/debug/GpuTime"
import { useDebugMode } from "@/debug/useDebugMode"
import { Interact } from "@/interact/Interact"
import { LedgeTrace } from "@/ledges/LedgeTrace"
import { Lights } from "@/lights/Lights"
import { LoadingBoundary } from "@/loading/LoadingBoundary"
import { WarmUp } from "@/loading/WarmUp"
import { MotionReadout } from "@/player/MotionReadout"
import { Player } from "@/player/Player"
import { PlaytestCourse } from "@/playtest/PlaytestCourse"
import { PostProcessing } from "@/postprocessing/PostProcessing"
import { FloorCollider } from "@/room/FloorCollider"
import { Room } from "@/room/Room"
import { Star } from "@/stars/Star"
import { ThrowPath } from "@/throwing/ThrowPath"
import { Tree } from "@/tree/Tree"
import { useTuningPersistence } from "@/tuning/useTuningPersistence"
import { PIXEL_RATIO, SOFT_SHADOWS } from "./canvasSettings"
import { NoGraphicsMessage } from "./NoGraphicsMessage"
import { GRAVITY, PHYSICS_STEP_PRIORITY, PHYSICS_TIME_STEP } from "./physicsSettings"
import { TuningPanel } from "./TuningPanel"
import { WebGPUCanvas } from "./WebGPUCanvas"

const INITIAL_CAMERA_POSITION: Vector3Tuple = [5, 5, 5]

const INITIAL_CAMERA = {
  position: INITIAL_CAMERA_POSITION,
  fov: 60,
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
  const debugMode = useDebugMode()

  return (
    <>
      <Environment preset={NIGHT_SKY} />
      <Lights />
      <Tree />
      <Star />
      <Room />
      <Physics
        debug={debugMode}
        timeStep={PHYSICS_TIME_STEP}
        gravity={GRAVITY}
        colliders={false}
        updatePriority={PHYSICS_STEP_PRIORITY}
      >
        <FloorCollider />
        <PlaytestCourse />
        <Player />
        <Balls />
        <Interact />
        <ThrowPath />
        <LedgeTrace />
        <MotionReadout />
      </Physics>
      <PostProcessing />
      <WarmUp />
      <GpuTime />
    </>
  )
}
