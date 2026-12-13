import { Environment } from "@react-three/drei"
import { Physics } from "@react-three/rapier"
import type { ReactNode } from "react"
import type { Vector3Tuple } from "three"
import { GpuTime } from "@/debug/GpuTime"
import { useDebugMode } from "@/debug/useDebugMode"
import { LedgeTrace } from "@/ledges/LedgeTrace"
import { Lights } from "@/lights/Lights"
import { RenderLights } from "@/lights/RenderLights"
import { LoadingBoundary } from "@/loading/LoadingBoundary"
import { WarmUp } from "@/loading/WarmUp"
import { MotionReadout } from "@/player/MotionReadout"
import { Player } from "@/player/Player"
import { PostProcessing } from "@/postprocessing/PostProcessing"
import { RenderColor } from "@/render/RenderColor"
import { EnvironmentColliders } from "@/room/EnvironmentColliders"
import { Room } from "@/room/Room"
import { TrunkCollider } from "@/room/TrunkCollider"
import { Star } from "@/stars/Star"
import { Tree } from "@/tree/Tree"
import { useTuningPersistence } from "@/tuning/useTuningPersistence"
import { PIXEL_RATIO, SOFT_SHADOWS } from "./canvasSettings"
import { FramePacer } from "./FramePacer"
import { NoGraphicsMessage } from "./NoGraphicsMessage"
import { GRAVITY, PHYSICS_STEP_PRIORITY, PHYSICS_TIME_STEP } from "./physicsSettings"
import { TuningPanel } from "./TuningPanel"
import { WebGPUCanvas } from "./WebGPUCanvas"

const INITIAL_CAMERA_POSITION: Vector3Tuple = [5, 5, 5]

const INITIAL_CAMERA = {
  position: INITIAL_CAMERA_POSITION,
  fov: 60,
  near: 0.05,
  far: 500,
}

const NIGHT_SKY = "night"

const PACED_BY_FRAME_PACER = "never"

export type SceneGround = {
  room?: ReactNode
  groundColliders?: ReactNode
}

type WorldCanvasProps = SceneGround & { children: ReactNode }

export function WorldCanvas({ children, ...ground }: WorldCanvasProps) {
  return (
    <>
      <TuningPanel />
      <WebGPUCanvas
        shadows={SOFT_SHADOWS}
        dpr={PIXEL_RATIO}
        camera={INITIAL_CAMERA}
        fallback={<NoGraphicsMessage />}
        frameloop={PACED_BY_FRAME_PACER}
      >
        <FramePacer />
        <LoadingBoundary>
          <Scene {...ground}>{children}</Scene>
        </LoadingBoundary>
      </WebGPUCanvas>
    </>
  )
}

function Scene({
  room = <Room />,
  groundColliders = <EnvironmentColliders />,
  children,
}: WorldCanvasProps) {
  useTuningPersistence()
  const debugMode = useDebugMode()

  return (
    <>
      <Environment preset={NIGHT_SKY} />
      <Lights />
      <RenderLights />
      <RenderColor />
      <Star />
      {room}
      <Physics
        debug={debugMode}
        timeStep={PHYSICS_TIME_STEP}
        gravity={GRAVITY}
        colliders={false}
        updatePriority={PHYSICS_STEP_PRIORITY}
      >
        {groundColliders}
        <TrunkCollider />
        <Tree />
        <Player />
        {children}
        <LedgeTrace />
        <MotionReadout />
      </Physics>
      <PostProcessing />
      <WarmUp />
      <GpuTime />
    </>
  )
}
