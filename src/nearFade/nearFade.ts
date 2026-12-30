import type { Material } from "three"
import {
  bool,
  float,
  floor,
  fract,
  mod,
  positionView,
  renderGroup,
  screenCoordinate,
  smoothstep,
  uniform,
} from "three/tsl"
import type { Node, NodeMaterial } from "three/webgpu"

const SMALLEST_FADE_BAND = 0.01

const COARSE_CELL = 2

const FINE_WEIGHT = 0.25

const HALF_STEP = 1 / 32

const CASTS_WHOLE_SHADOW = bool(true)

const fadeStart = uniform(0.6).setGroup(renderGroup)

const fadeEnd = uniform(0.2).setGroup(renderGroup)

const playerShown = uniform(1).setGroup(renderGroup)

const threshold = bayer4x4(screenCoordinate.xy)

const shownByDistance = smoothstep(fadeEnd, fadeStart, positionView.length())

const nearCameraMask = shownByDistance.greaterThan(threshold)

const playerMask = shownByDistance.min(playerShown).greaterThan(threshold)

export function setNearFade(start: number, end: number) {
  fadeEnd.value = end
  fadeStart.value = Math.max(start, end + SMALLEST_FADE_BAND)
}

export function showPlayer(share: number) {
  playerShown.value = share
}

export function fadeNearCamera<M extends Material>(material: M) {
  return maskWith(material, nearCameraMask, "nearFade")
}

export function fadeNearCameraAndBy<M extends Material>(
  material: M,
  share: Node<"float">,
  programKey: string,
) {
  return maskWith(material, shownByDistance.min(share).greaterThan(threshold), programKey)
}

export function fadeWithPlayer<M extends Material>(material: M) {
  return maskWith(material, playerMask, "playerFade")
}

function maskWith<M extends Material>(material: M, mask: Node<"bool">, programKey: string) {
  Object.assign(material, { maskNode: mask, maskShadowNode: CASTS_WHOLE_SHADOW })
  if (!(material as unknown as NodeMaterial).isNodeMaterial) {
    material.customProgramCacheKey = () => programKey
  }
  return material
}

function bayer4x4(pixel: Node<"vec2">) {
  const coarse = floor(pixel.div(COARSE_CELL))
  return bayer2x2(coarse)
    .mul(FINE_WEIGHT)
    .add(bayer2x2(floor(pixel)))
    .add(HALF_STEP)
}

function bayer2x2(cell: Node<"vec2">) {
  const odd = mod(cell, float(2))
  return fract(odd.x.mul(0.5).add(odd.y.mul(0.75)))
}
