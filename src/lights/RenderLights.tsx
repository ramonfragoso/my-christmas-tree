import { useFrame, useThree } from "@react-three/fiber"
import { useEffect, useRef } from "react"
import { BasicShadowMap, type DirectionalLight, PCFShadowMap, VSMShadowMap } from "three"
import { playerSpot } from "@/player/playerSpot"
import { refreshMaterials } from "@/render/refreshMaterials"
import { useAffordable } from "@/touch/useAffordable"
import { keyLight, towardKeyLight } from "./keyLight"
import { type ShadowTypeName, useRenderLightsTuning } from "./useRenderLightsTuning"

const KEY_DISTANCE = 12

const KEY_AIM_HEIGHT = 0.9

const KEY_SHADOW_REACH = 4

const KEY_SHADOW_NEAR = 0.5

const KEY_SHADOW_FAR = 30

const SHADOW_MAP_TYPES = { Basic: BasicShadowMap, PCF: PCFShadowMap, VSM: VSMShadowMap }

export function RenderLights() {
  const tuning = useRenderLightsTuning()
  const key = useRef<DirectionalLight>(null!)
  const scene = useThree((state) => state.scene)
  const renderer = useThree((state) => state.gl)
  const { shadows } = useAffordable()
  const castsShadows = tuning.keyCastShadows && shadows
  useShadowType(tuning.shadowType)

  useEffect(() => {
    scene.environmentIntensity = tuning.environmentIntensity
  }, [scene, tuning.environmentIntensity])

  useEffect(() => {
    refreshMaterials(scene)
  }, [scene, renderer, castsShadows, shadows])

  useFrame(() => {
    const light = key.current
    towardKeyLight(keyLight.towardLight, tuning.keyAzimuth, tuning.keyElevation)
    light.target.position.copy(playerSpot.feet)
    light.target.position.y += KEY_AIM_HEIGHT
    light.position.copy(light.target.position).addScaledVector(keyLight.towardLight, KEY_DISTANCE)
    light.target.updateMatrixWorld()
  })

  return (
    <>
      <directionalLight
        ref={key}
        color={tuning.keyColor}
        intensity={tuning.keyIntensity}
        castShadow={castsShadows}
        shadow-mapSize-width={tuning.shadowMapSize}
        shadow-mapSize-height={tuning.shadowMapSize}
        shadow-bias={tuning.shadowBias}
        shadow-normalBias={tuning.shadowNormalBias}
        shadow-radius={tuning.shadowRadius}
        shadow-camera-left={-KEY_SHADOW_REACH}
        shadow-camera-right={KEY_SHADOW_REACH}
        shadow-camera-top={KEY_SHADOW_REACH}
        shadow-camera-bottom={-KEY_SHADOW_REACH}
        shadow-camera-near={KEY_SHADOW_NEAR}
        shadow-camera-far={KEY_SHADOW_FAR}
      />
      <hemisphereLight
        color={tuning.hemisphereSky}
        groundColor={tuning.hemisphereGround}
        intensity={tuning.hemisphereIntensity}
      />
    </>
  )
}

function useShadowType(type: ShadowTypeName) {
  const scene = useThree((state) => state.scene)
  const renderer = useThree((state) => state.gl)

  useEffect(() => {
    const shadowMapType = SHADOW_MAP_TYPES[type]
    if (renderer.shadowMap.type === shadowMapType) return
    renderer.shadowMap.type = shadowMapType
    refreshMaterials(scene)
  }, [renderer, scene, type])
}
