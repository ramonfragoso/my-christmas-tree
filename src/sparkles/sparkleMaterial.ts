import {
  attribute,
  cameraWorldMatrix,
  color,
  cos,
  exp,
  float,
  mix,
  positionGeometry,
  sin,
  smoothstep,
  uniform,
  uv,
  varying,
  vec2,
  vec4,
} from "three/tsl"
import { MeshBasicNodeMaterial } from "three/webgpu"
import { BIRTH_ATTRIBUTE, LOOK_ATTRIBUTE, MOTION_ATTRIBUTE, SPARKLE_SHAPES } from "./sparklePool"

const SHORTEST_LIFE = 0.001

const DRAG = 2.2

const TURNS_BY = 2.4

const TWINKLES = 14

const TWINKLE_DEPTH = 0.3

const RING_WIDTH = 0.09

const RING_RADIUS = 0.78

const GLOW_STRENGTH = 0.6

const BETWEEN_SHAPES = 0.5

const DEEP_GOLD = "#ff9d1c"

const PALE_GOLD = "#fff3b8"

export function createSparkleMaterial() {
  const now = uniform(0)
  const birth = attribute<"vec4">(BIRTH_ATTRIBUTE, "vec4")
  const motion = attribute<"vec4">(MOTION_ATTRIBUTE, "vec4")
  const look = attribute<"vec4">(LOOK_ATTRIBUTE, "vec4")

  const elapsed = now.sub(birth.w)
  const age = elapsed.div(motion.w.max(SHORTEST_LIFE)).clamp(0, 1)
  const alive = age.lessThan(1).select(float(1), float(0))
  const isGlint = look.z.lessThan(SPARKLE_SHAPES.glow - BETWEEN_SHAPES)
  const twinkle = sin(age.mul(TWINKLES).add(look.w.mul(TWINKLES)))
    .mul(TWINKLE_DEPTH)
    .add(1 - TWINKLE_DEPTH)
  const glintSize = smoothstep(0, 0.2, age)
    .mul(smoothstep(0.35, 1, age).oneMinus())
    .mul(twinkle)
  const swelling = age.oneMinus().pow(3).oneMinus()
  const size = look.x.mul(isGlint.select(glintSize, swelling)).mul(alive)
  const glided = exp(elapsed.mul(-DRAG)).oneMinus().div(DRAG)
  const center = birth.xyz.add(motion.xyz.mul(glided))
  const angle = look.w
    .sub(0.5)
    .add(age.mul(look.w.sub(0.5)))
    .mul(TURNS_BY)
  const corner = positionGeometry.xy
  const turned = vec2(
    corner.x.mul(cos(angle)).sub(corner.y.mul(sin(angle))),
    corner.x.mul(sin(angle)).add(corner.y.mul(cos(angle))),
  )
  const towardCamera = cameraWorldMatrix.mul(vec4(turned, 0, 0)).xyz

  const shownAge = varying(age)
  const strength = varying(look.y)
  const shape = varying(look.z)
  const across = uv().mul(2).sub(1)
  const fromMiddle = across.length()
  const pinched = across.x.abs().sqrt().add(across.y.abs().sqrt())
  const glint = smoothstep(0.72, 1, pinched).oneMinus()
  const glow = fromMiddle.oneMinus().clamp(0, 1).pow(2).mul(GLOW_STRENGTH)
  const ring = smoothstep(0, RING_WIDTH, fromMiddle.sub(RING_RADIUS).abs()).oneMinus()
  const fading = shownAge.mul(shownAge).oneMinus()
  const soft = shape
    .lessThan(SPARKLE_SHAPES.ring - BETWEEN_SHAPES)
    .select(glow, ring)
    .mul(fading)
  const body = shape.lessThan(SPARKLE_SHAPES.glow - BETWEEN_SHAPES).select(glint, soft)
  const heart = smoothstep(0.1, 0.75, pinched).oneMinus()

  const material = new MeshBasicNodeMaterial({ transparent: true, depthWrite: false })
  material.positionNode = center.add(towardCamera.mul(size.div(2)))
  material.colorNode = mix(color(DEEP_GOLD), color(PALE_GOLD), heart)
  material.opacityNode = body.mul(strength)
  return { material, now }
}
