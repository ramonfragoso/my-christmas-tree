import {
  abs,
  dot,
  float,
  Fn,
  getViewPosition,
  If,
  int,
  Loop,
  max,
  rtt,
  textureSize,
  uniform,
  uv,
  vec2,
  vec4,
} from "three/tsl"
import { type Node, type PerspectiveCamera, RedFormat, type TextureNode } from "three/webgpu"

type BlurInputs = {
  occlusion: TextureNode
  depth: TextureNode
  normal: TextureNode
  camera: PerspectiveCamera
  reversedDepth: boolean
}

const NOISE_TILE = 5

const TAPS = NOISE_TILE * NOISE_TILE

const TO_TILE_CENTER = (NOISE_TILE - 1) / 2

const UNOCCLUDED = 1

export function blurOcclusion({ occlusion, depth, normal, camera, reversedDepth }: BlurInputs) {
  const spread = uniform(1)
  const edge = uniform(1)
  const toView = uniform(camera.projectionMatrixInverse)
  const isSurface = (depthThere: Node<"float">) =>
    reversedDepth ? depthThere.greaterThan(0) : depthThere.lessThan(1)

  const blurred = Fn(() => {
    const here = uv()
    const depthHere = depth.sample(here).r.toVar()
    const result = float(UNOCCLUDED).toVar()

    If(isSurface(depthHere), () => {
      const position = getViewPosition(here, depthHere, toView).toVar()
      const facing = normal.sample(here).xyz.toVar()
      const reach = position.z.negate().mul(edge).toVar()
      const step = vec2(spread)
        .div(vec2(sizeOf(occlusion)))
        .toVar()
      const sum = occlusion.sample(here).r.toVar()
      const weights = float(1).toVar()

      Loop(TAPS, ({ i }) => {
        const tap = vec2(float(i.mod(int(NOISE_TILE))), float(i.div(int(NOISE_TILE))))
        const there = here.add(tap.sub(TO_TILE_CENTER).mul(step)).toVar()
        const depthThere = depth.sample(there).r.toVar()
        const offPlane = abs(dot(getViewPosition(there, depthThere, toView).sub(position), facing))
        const closeness = max(float(1).sub(offPlane.div(reach)), 0)
        const weight = isSurface(depthThere).select(closeness, float(0)).toVar()
        sum.addAssign(occlusion.sample(there).r.mul(weight))
        weights.addAssign(weight)
      })

      result.assign(sum.div(weights))
    })

    return vec4(result, 0, 0, 1)
  })

  return { texture: rtt(blurred(), null, null, { format: RedFormat }), spread, edge }
}

function sizeOf(texture: TextureNode) {
  return textureSize(texture, int(0)) as unknown as Node<"uvec2">
}
