import {
  attribute,
  cameraWorldMatrix,
  color,
  exp,
  float,
  mix,
  mx_fractal_noise_float,
  positionGeometry,
  positionView,
  positionWorld,
  smoothstep,
  uniform,
  uv,
  varying,
  vec3,
  vec4,
} from "three/tsl"
import { MeshBasicNodeMaterial } from "three/webgpu"
import { BIRTH_ATTRIBUTE, LOOK_ATTRIBUTE, MOTION_ATTRIBUTE } from "./puffPool"

const SHORTEST_LIFE = 0.001

const RESTS_ABOVE_GROUND = 0.3

const GROUND_BLEND_METERS = 0.12

const GONE_NEAR_CAMERA = 0.3

const WHOLE_FROM_CAMERA = 1

const LUMPS_ACROSS = 1.7

const LUMP_OCTAVES = 2

const LUMP_DEPTH = 0.32

const LUMP_CHURN = 0.7

const SEEDS_APART = 40

const ROUNDNESS = 1.1

const EDGE_FROM = 0.82

const WEARS_LATE = 2.2

const WORN_AT_LAST = 0.7

const APPEARS_BY = 0.06

const DARK_BELOW = -0.6

const LIT_ABOVE = 0.5

export function createDustMaterial() {
  const uniforms = {
    now: uniform(0),
    color: uniform(color("#ffffff")),
    shade: uniform(0),
    softness: uniform(0.5),
    drag: uniform(3),
    rise: uniform(0),
  }
  const birth = attribute<"vec4">(BIRTH_ATTRIBUTE, "vec4")
  const motion = attribute<"vec4">(MOTION_ATTRIBUTE, "vec4")
  const look = attribute<"vec4">(LOOK_ATTRIBUTE, "vec4")

  const elapsed = uniforms.now.sub(birth.w)
  const age = elapsed.div(motion.w.max(SHORTEST_LIFE)).clamp(0, 1)
  const swelling = age.oneMinus().pow(3).oneMinus()
  const size = mix(look.x, look.y, swelling).mul(age.lessThan(1).select(float(1), float(0)))
  const glided = exp(uniforms.drag.mul(elapsed).negate()).oneMinus().div(uniforms.drag)
  const lifted = uniforms.rise.mul(elapsed).add(size.mul(RESTS_ABOVE_GROUND))
  const center = birth.xyz.add(motion.xyz.mul(glided)).add(vec3(0, lifted, 0))
  const towardCamera = cameraWorldMatrix.mul(vec4(positionGeometry.xy, 0, 0)).xyz
  const halfSize = size.div(2)

  const shownAge = varying(age)
  const shownOpacity = varying(look.z)
  const seed = varying(look.w)
  const groundHeight = varying(birth.y)

  const across = uv().mul(2).sub(1)
  const lumps = mx_fractal_noise_float(
    vec3(across.mul(LUMPS_ACROSS), seed.mul(SEEDS_APART).add(shownAge.mul(LUMP_CHURN))),
    LUMP_OCTAVES,
  ).mul(LUMP_DEPTH)
  const fromMiddle = across.length()
  const density = fromMiddle.mul(ROUNDNESS).oneMinus().add(lumps)
  const worn = shownAge.pow(WEARS_LATE).mul(WORN_AT_LAST)
  const withinQuad = smoothstep(EDGE_FROM, 1, fromMiddle).oneMinus()
  const body = smoothstep(worn, worn.add(uniforms.softness), density).mul(withinQuad)
  const fading = shownAge
    .mul(shownAge)
    .oneMinus()
    .mul(smoothstep(0, APPEARS_BY, shownAge))
  const aboveGround = smoothstep(0, GROUND_BLEND_METERS, positionWorld.y.sub(groundHeight))
  const awayFromCamera = smoothstep(GONE_NEAR_CAMERA, WHOLE_FROM_CAMERA, positionView.z.negate())
  const lit = smoothstep(DARK_BELOW, LIT_ABOVE, across.y.add(lumps))

  const material = new MeshBasicNodeMaterial({ transparent: true, depthWrite: false })
  material.positionNode = center.add(towardCamera.mul(halfSize))
  material.colorNode = uniforms.color.mul(mix(uniforms.shade.oneMinus(), float(1), lit))
  material.opacityNode = body.mul(fading).mul(shownOpacity).mul(aboveGround).mul(awayFromCamera)
  return { material, uniforms }
}
