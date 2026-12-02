"use client"

import { type RapierRigidBody } from "@react-three/rapier"
import { useRef } from "react"
import { Vector3, type Vector3Tuple } from "three"
import { TuningPanel } from "@/world/TuningPanel"
import { PIXEL_RATIO, SOFT_SHADOWS } from "@/world/canvasSettings"
import { NoGraphicsMessage } from "@/world/NoGraphicsMessage"
import { WebGPUCanvas } from "@/world/WebGPUCanvas"
import { LoadingBoundary } from "@/loading/LoadingBoundary"
import { OrbLabScene } from "./OrbLabScene"

const LAB_CAMERA_POSITION: Vector3Tuple = [0, 0, 5]

const LAB_CAMERA = {
  position: LAB_CAMERA_POSITION,
  fov: 45,
  near: 0.1,
  far: 500,
}

const PUSH = new Vector3(0, 0, 5)

export function OrbLab() {
  const orbBody = useRef<RapierRigidBody>(null)

  return (
    <div className="relative h-screen w-full">
      <button
        onClick={() => orbBody.current?.applyImpulse(PUSH, true)}
        className="absolute top-4 left-4 z-10 rounded bg-blue-500 px-4 py-2 text-white transition-colors hover:bg-blue-600"
      >
        Apply Force (0, 0, 5)
      </button>
      <TuningPanel />
      <WebGPUCanvas
        shadows={SOFT_SHADOWS}
        dpr={PIXEL_RATIO}
        camera={LAB_CAMERA}
        fallback={<NoGraphicsMessage />}
      >
        <LoadingBoundary>
          <OrbLabScene orbBody={orbBody} />
        </LoadingBoundary>
      </WebGPUCanvas>
    </div>
  )
}
