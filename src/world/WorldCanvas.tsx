import { Environment } from "@react-three/drei"
import { Physics } from "@react-three/rapier"
import type { ReactNode } from "react"
import type { Vector3Tuple } from "three"
import { GpuTime } from "@/debug/GpuTime"
import { useDebugMode } from "@/debug/useDebugMode"
import { DoubleDoor } from "@/doors/DoubleDoor"
import { Dust } from "@/dust/Dust"
import { LedgeTrace } from "@/ledges/LedgeTrace"
import { Lights } from "@/lights/Lights"
import { RenderLights } from "@/lights/RenderLights"
import { LoadingBoundary } from "@/loading/LoadingBoundary"
import { WarmUp } from "@/loading/WarmUp"
import { MotionReadout } from "@/player/MotionReadout"
import { Player } from "@/player/Player"
import { PlayerSounds } from "@/playerSounds/PlayerSounds"
import { PostProcessing } from "@/postprocessing/PostProcessing"
import { RenderColor } from "@/render/RenderColor"
import { EnvironmentColliders } from "@/room/EnvironmentColliders"
import { Room } from "@/room/Room"
import { TrunkCollider } from "@/room/TrunkCollider"
import { SoundSystem } from "@/sound/SoundSystem"
import { Sparkles } from "@/sparkles/Sparkles"
import { Star } from "@/stars/Star"
import { StarChoosing } from "@/starStation/StarChoosing"
import { Tree } from "@/tree/Tree"
import { useTuningPersistence } from "@/tuning/useTuningPersistence"
import { useCanvasResolution } from "./canvasResolution"
import { MEASURED_BEFORE_TURNING, SOFT_SHADOWS } from "./canvasSettings"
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

const NIGHT_SKY = "/textures/dikhololo_night_1k.hdr"

const PACED_BY_FRAME_PACER = "never"

export function WorldCanvas({ children }: { children: ReactNode }) {
  const resolution = useCanvasResolution()

  return (
    <>
      <TuningPanel />
      <WebGPUCanvas
        shadows={SOFT_SHADOWS}
        dpr={resolution}
        resize={MEASURED_BEFORE_TURNING}
        camera={INITIAL_CAMERA}
        fallback={<NoGraphicsMessage />}
        frameloop={PACED_BY_FRAME_PACER}
      >
        <FramePacer />
        <LoadingBoundary>
          <Scene>{children}</Scene>
        </LoadingBoundary>
      </WebGPUCanvas>
    </>
  )
}

function Scene({ children }: { children: ReactNode }) {
  useTuningPersistence()
  const debugMode = useDebugMode()

  return (
    <>
      <Environment files={NIGHT_SKY} />
      <Lights />
      <RenderLights />
      <RenderColor />
      <Star />
      <Room />
      <Physics
        debug={debugMode}
        timeStep={PHYSICS_TIME_STEP}
        gravity={GRAVITY}
        colliders={false}
        updatePriority={PHYSICS_STEP_PRIORITY}
      >
        <EnvironmentColliders />
        <DoubleDoor />
        <TrunkCollider />
        <Tree />
        <Player />
        {children}
        <LedgeTrace />
        <MotionReadout />
      </Physics>
      <StarChoosing />
      <Dust />
      <Sparkles />
      <SoundSystem />
      <PlayerSounds />
      <PostProcessing />
      <WarmUp />
      <GpuTime />
    </>
  )
}
