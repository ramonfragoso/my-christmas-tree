import { useFrame, useThree } from "@react-three/fiber"
import { useEffect, useLayoutEffect, useMemo, useRef } from "react"
import { BasicShadowMap, type DirectionalLight, PCFShadowMap, Vector3, VSMShadowMap } from "three"
import { playerSpot } from "@/player/playerSpot"
import { refreshMaterials } from "@/render/refreshMaterials"
import { useAffordable } from "@/touch/useAffordable"
import { keyLight, towardKeyLight } from "./keyLight"
import {
  aimKeyLight,
  createShadowFade,
  fadingShadowFilter,
  keyShadowDepth,
  setShadowFade,
} from "./keyShadow"
import { type ShadowTypeName, useRenderLightsTuning } from "./useRenderLightsTuning"

const KEY_AIM_HEIGHT = 0.9

const SHADOW_MAP_TYPES = { Basic: BasicShadowMap, PCF: PCFShadowMap, VSM: VSMShadowMap }

const aim = new Vector3()

export function RenderLights() {
  const tuning = useRenderLightsTuning()
  const key = useRef<DirectionalLight>(null!)
  const scene = useThree((state) => state.scene)
  const renderer = useThree((state) => state.gl)
  const { shadows } = useAffordable()
  const castsShadows = tuning.keyCastShadows && shadows
  const reach = tuning.shadowReach
  const { distance, near, far } = keyShadowDepth(reach)
  const shadowFilter = useShadowFilter(tuning.shadowType, tuning.shadowFade)
  useShadowType(tuning.shadowType)

  useLayoutEffect(() => {
    key.current.shadow.camera.updateProjectionMatrix()
  }, [reach])

  useEffect(() => {
    scene.environmentIntensity = tuning.environmentIntensity
  }, [scene, tuning.environmentIntensity])

  useEffect(() => {
    refreshMaterials(scene)
  }, [scene, renderer, castsShadows, shadows])

  useFrame(() => {
    const light = key.current
    towardKeyLight(keyLight.towardLight, tuning.keyAzimuth, tuning.keyElevation)
    aim.copy(playerSpot.feet)
    aim.y += KEY_AIM_HEIGHT
    aimKeyLight(light, aim, keyLight.towardLight, distance)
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
        shadow-bias={-tuning.shadowDepthBias / (far - near)}
        shadow-normalBias={tuning.shadowNormalBias}
        shadow-radius={tuning.shadowRadius}
        shadow-filterNode={shadowFilter}
        shadow-camera-left={-reach}
        shadow-camera-right={reach}
        shadow-camera-top={reach}
        shadow-camera-bottom={-reach}
        shadow-camera-near={near}
        shadow-camera-far={far}
      />
      <hemisphereLight
        color={tuning.hemisphereSky}
        groundColor={tuning.hemisphereGround}
        intensity={tuning.hemisphereIntensity}
      />
    </>
  )
}

function useShadowFilter(type: ShadowTypeName, fadeShare: number) {
  const fade = useMemo(createShadowFade, [])
  useLayoutEffect(() => setShadowFade(fade, fadeShare), [fade, fadeShare])
  return useMemo(() => fadingShadowFilter(type, fade), [type, fade])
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
