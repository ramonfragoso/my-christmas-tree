import {
  atan,
  attribute,
  cameraPosition,
  cameraProjectionMatrix,
  color,
  cross,
  distance,
  float,
  fract,
  fwidth,
  max,
  mix,
  positionLocal,
  smoothstep,
  time,
  uniform,
  varying,
  vec4,
} from "three/tsl"
import { DoubleSide, MeshBasicNodeMaterial, type Node } from "three/webgpu"

export const DIRECTION_ATTRIBUTE = "throwPathDirection"

export const SIDE_ATTRIBUTE = "throwPathSide"

export const RING_INNER_RADIUS = 0.18

export const RING_OUTER_RADIUS = 0.36

const RING_DASHES = 10

const RING_DASH_SOFTNESS = 0.04

const SHORTEST_DIRECTION = 0.00001

const CORE_EDGE_FROM = 0.34

const CORE_EDGE_TO = 0.52

const HALO_STRENGTH = 0.6

const WHITE_HEART_EDGE = 0.3

const EMERGES_OVER_METERS = 0.6

const THOUSANDTHS = 0.001

export function createThrowPathUniforms() {
  return {
    glow: uniform(color("#0090ff")),
    core: uniform(color("#b8f4ff")),
    opacity: uniform(0.9),
    width: uniform(14),
    dashLength: uniform(0.32),
    gapLength: uniform(0.16),
    flowSpeed: uniform(1.5),
  }
}

export type ThrowPathUniforms = ReturnType<typeof createThrowPathUniforms>

export function createArcMaterial(uniforms: ThrowPathUniforms) {
  const pathDirection = attribute<"vec3">(DIRECTION_ATTRIBUTE, "vec3")
  const pathSide = attribute<"vec2">(SIDE_ATTRIBUTE, "vec2")

  const sideways = cross(pathDirection, cameraPosition.sub(positionLocal))
  const outward = sideways.div(max(sideways.length(), SHORTEST_DIRECTION))
  const halfWidth = distance(cameraPosition, positionLocal)
    .mul(uniforms.width.mul(THOUSANDTHS))
    .div(cameraProjectionMatrix.mul(vec4(0, 1, 0, 0)).y)

  const across = varying(pathSide.x)
  const along = varying(pathSide.y)

  const period = uniforms.dashLength.add(uniforms.gapLength)
  const travelled = along.sub(time.mul(uniforms.flowSpeed)).div(period)
  const softness = fwidth(along).div(period)
  const dashes = dashMask(fract(travelled), uniforms.dashLength.div(period), softness)
  const emerging = smoothstep(0, EMERGES_OVER_METERS, along)

  const material = glowingMaterial(uniforms, across.abs(), dashes.mul(emerging))
  material.positionNode = positionLocal.add(outward.mul(pathSide.x).mul(halfWidth))
  return material
}

export function createRingMaterial(uniforms: ThrowPathUniforms) {
  const fromCenter = positionLocal.xy.length()
  const middle = float((RING_INNER_RADIUS + RING_OUTER_RADIUS) / 2)
  const halfSpan = float((RING_OUTER_RADIUS - RING_INNER_RADIUS) / 2)
  const across = fromCenter.sub(middle).div(halfSpan).abs()
  const turns = atan(positionLocal.y, positionLocal.x).div(Math.PI * 2)
  const spun = turns.mul(RING_DASHES).sub(time.mul(uniforms.flowSpeed))
  const share = uniforms.dashLength.div(uniforms.dashLength.add(uniforms.gapLength))
  const dashes = dashMask(fract(spun), share, float(RING_DASH_SOFTNESS))

  return glowingMaterial(uniforms, across, dashes)
}

function dashMask(phase: Node<"float">, share: Node<"float">, softness: Node<"float">) {
  const starting = smoothstep(0, softness, phase)
  const ending = smoothstep(share, share.add(softness), phase).oneMinus()
  return starting.mul(ending)
}

function glowingMaterial(uniforms: ThrowPathUniforms, across: Node<"float">, shown: Node<"float">) {
  const core = smoothstep(CORE_EDGE_FROM, CORE_EDGE_TO, across).oneMinus()
  const halo = across.oneMinus().clamp(0, 1).pow(2).mul(HALO_STRENGTH)

  const whiteHeart = smoothstep(0, WHITE_HEART_EDGE, across).oneMinus()

  const material = new MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
  })
  material.forceSinglePass = true
  material.colorNode = mix(uniforms.glow, uniforms.core, whiteHeart)
  material.opacityNode = max(core, halo).mul(shown).mul(uniforms.opacity)
  return material
}
