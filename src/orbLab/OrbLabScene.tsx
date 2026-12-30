import { Environment, OrbitControls } from "@react-three/drei"
import { Physics, type RapierRigidBody, RigidBody } from "@react-three/rapier"
import type { RefObject } from "react"
import { Vector3, type Vector3Tuple } from "three"
import { useDebugMode } from "@/debug/useDebugMode"
import { Lights } from "@/lights/Lights"
import { useOrbModel } from "@/orbs/useOrbModel"
import { useTuningPersistence } from "@/tuning/useTuningPersistence"
import { HangingOrb } from "./HangingOrb"

const GRAVITY: Vector3Tuple = [0, -9.81, 0]

const STUDIO = "/textures/studio_small_03_1k.hdr"

const LAB_ORB = "red"

const LAB_ORB_POINT = new Vector3(0, 0, 0)

const LAB_ORB_NORMAL = new Vector3(0, 1, 0)

const LAB_ORB_SIZE = 0.8

const PLATFORM_POSITION: Vector3Tuple = [0, -1, 0]

const PLATFORM_SIZE: Vector3Tuple = [10, 0.1, 10]

const PLATFORM_COLOR = "#888888"

const FIXED = "fixed"

export function OrbLabScene({ orbBody }: { orbBody: RefObject<RapierRigidBody | null> }) {
  useTuningPersistence()
  const debugMode = useDebugMode()
  const { orbs, chain } = useOrbModel()

  return (
    <>
      <Environment files={STUDIO} background />
      <Lights />
      <Physics gravity={GRAVITY} debug={debugMode}>
        <HangingOrb
          body={orbBody}
          orb={orbs[LAB_ORB]}
          chain={chain}
          point={LAB_ORB_POINT}
          normal={LAB_ORB_NORMAL}
          size={LAB_ORB_SIZE}
        />
        <RigidBody type={FIXED} position={PLATFORM_POSITION}>
          <mesh receiveShadow>
            <boxGeometry args={PLATFORM_SIZE} />
            <meshStandardMaterial color={PLATFORM_COLOR} />
          </mesh>
        </RigidBody>
      </Physics>
      <OrbitControls makeDefault />
    </>
  )
}
