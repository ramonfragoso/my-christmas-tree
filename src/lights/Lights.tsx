import { useHelper } from "@react-three/drei"
import { useFrame } from "@react-three/fiber"
import { useRef } from "react"
import {
  type DirectionalLight,
  DirectionalLightHelper,
  type PointLight,
  PointLightHelper,
  type Vector3Tuple,
} from "three"
import { useDebugMode } from "@/debug/useDebugMode"
import { useAffordable } from "@/touch/useAffordable"
import { showRoofTo } from "./roofLayer"
import { useLightsTuning } from "./useLightsTuning"

const FILL_POSITION: Vector3Tuple = [5, 10, -4]

const MOON_SHADOW_SIZE = 2048

const MOON_HELPER_SIZE = 1

const POINT_HELPER_SIZE = 0.5

export function Lights() {
  const lighting = useLightsTuning()
  const debugMode = useDebugMode()
  const { shadows } = useAffordable()
  const moon = useRef<DirectionalLight>(null!)
  const fill = useRef<PointLight>(null!)
  useFrame(() => showRoofTo(moon.current))
  useHelper(debugMode && moon, DirectionalLightHelper, MOON_HELPER_SIZE, lighting.moonColor)
  useHelper(debugMode && fill, PointLightHelper, POINT_HELPER_SIZE, lighting.fillColor)

  return (
    <>
      <ambientLight intensity={lighting.ambientIntensity} />
      <directionalLight
        ref={moon}
        position={lighting.moonPosition as Vector3Tuple}
        intensity={lighting.moonIntensity}
        color={lighting.moonColor}
        castShadow={shadows}
        shadow-mapSize-width={MOON_SHADOW_SIZE}
        shadow-mapSize-height={MOON_SHADOW_SIZE}
      />
      <pointLight
        ref={fill}
        position={FILL_POSITION}
        intensity={lighting.fillIntensity}
        color={lighting.fillColor}
      />
    </>
  )
}
