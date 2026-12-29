import type { Material } from "three"
import { materialColor, mx_fractal_noise_float, positionWorld, vec3 } from "three/tsl"
import type { Node } from "three/webgpu"

const SHADE_UNDER_THE_AMBIENT_LIGHT = 0.32

const BLOTCHES_PER_METER = 0.45

const PATCHES_PER_METER = 0.07

const OCTAVES = 3

const BLOTCH_STRENGTH = 0.14

const PATCH_STRENGTH = 0.1

export function mottleWall<M extends Material>(material: M) {
  const colorNode = materialColor.mul(mottledShade(positionWorld))
  Object.assign(material, { colorNode })
  material.customProgramCacheKey = () => "wallMottle"
  return material
}

export function mottledShade(position: Node<"vec3">) {
  const blotches = mx_fractal_noise_float(position.mul(BLOTCHES_PER_METER), OCTAVES)
  const patches = mx_fractal_noise_float(position.mul(PATCHES_PER_METER), OCTAVES)
  const shade = blotches.mul(BLOTCH_STRENGTH).add(patches.mul(PATCH_STRENGTH)).add(1)
  return vec3(shade.mul(SHADE_UNDER_THE_AMBIENT_LIGHT))
}
