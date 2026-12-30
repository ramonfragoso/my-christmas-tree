import { type DirectionalLight, Vector3 } from "three"
import {
  BasicShadowFilter,
  float,
  max,
  mix,
  PCFShadowFilter,
  smoothstep,
  uniform,
  VSMShadowFilter,
} from "three/tsl"
import type { ShadowTypeName } from "./useRenderLightsTuning"

const SHORTEST_LIGHT_DISTANCE = 12

const LIGHT_DISTANCE_PER_REACH = 2

const SHADOW_NEAR = 0.5

const MAP_CENTER = 0.5

const SMALLEST_FADE = 0.001

const NEARLY_OVERHEAD = 1e-6

const WORLD_UP = new Vector3(0, 1, 0)

const WORLD_RIGHT = new Vector3(1, 0, 0)

const SHADOW_FILTERS: Record<ShadowTypeName, any> = {
  Basic: BasicShadowFilter,
  PCF: PCFShadowFilter,
  VSM: VSMShadowFilter,
}

const across = new Vector3()

const upward = new Vector3()

export function keyShadowDepth(reach: number) {
  const distance = Math.max(SHORTEST_LIGHT_DISTANCE, reach * LIGHT_DISTANCE_PER_REACH)
  return { distance, near: SHADOW_NEAR, far: distance * 2 }
}

export function createShadowFade() {
  return uniform(SMALLEST_FADE)
}

export function setShadowFade(fade: ReturnType<typeof createShadowFade>, share: number) {
  fade.value = Math.max(share, SMALLEST_FADE)
}

export function fadingShadowFilter(
  type: ShadowTypeName,
  fade: ReturnType<typeof createShadowFade>,
) {
  return (inputs: any) => {
    const fromCenter = inputs.shadowCoord.xy.sub(MAP_CENTER).abs().div(MAP_CENTER)
    const towardEdge = max(fromCenter.x, fromCenter.y)
    const faded = smoothstep(float(1).sub(fade), 1, towardEdge)
    return mix(SHADOW_FILTERS[type](inputs), 1, faded)
  }
}

export function aimKeyLight(
  light: DirectionalLight,
  aim: Vector3,
  towardLight: Vector3,
  distance: number,
) {
  const { camera, mapSize } = light.shadow
  const target = light.target.position.copy(aim)
  across.crossVectors(WORLD_UP, towardLight)
  if (across.lengthSq() < NEARLY_OVERHEAD) across.copy(WORLD_RIGHT)
  across.normalize()
  upward.crossVectors(towardLight, across)
  snapAlong(target, across, (camera.right - camera.left) / mapSize.width)
  snapAlong(target, upward, (camera.top - camera.bottom) / mapSize.height)
  light.position.copy(target).addScaledVector(towardLight, distance)
  light.target.updateMatrixWorld()
}

function snapAlong(point: Vector3, axis: Vector3, texel: number) {
  const along = point.dot(axis)
  point.addScaledVector(axis, Math.round(along / texel) * texel - along)
}
