import { type MeshStandardMaterial, RepeatWrapping, type Texture } from "three"
import {
  attribute,
  float,
  mat3,
  normalView,
  positionGeometry,
  positionView,
  texture,
  varying,
  vec2,
  vec3,
  vec4,
} from "three/tsl"
import { MeshStandardNodeMaterial, type Node } from "three/webgpu"
import { mottledShade } from "@/room/wallMottle"

export const ACROSS_ATTRIBUTE = "unwrapAcross"

export const UPWARD_ATTRIBUTE = "unwrapUpward"

export const WORN_SIZE_ATTRIBUTE = "wornSize"

type SurfaceLook = {
  source: MeshStandardMaterial
  tileMeters: readonly [number, number]
  mottled: boolean
}

export function createSurfaceMaterial({ source, tileMeters, mottled }: SurfaceLook) {
  const { map, normalMap, roughnessMap, metalnessMap } = source
  const pattern = patternInMeters()
  const at = vec2(pattern.x.div(tileMeters[0]), pattern.y.div(tileMeters[1]).negate())
  const material = new MeshStandardNodeMaterial()
  const plain = vec3(source.color.r, source.color.g, source.color.b)
  const colored = map ? texture(repeating(map), at).rgb.mul(plain) : plain
  material.colorNode = mottled ? colored.mul(mottledShade(positionInMeters())) : colored
  material.roughnessNode = roughnessMap
    ? texture(repeating(roughnessMap), at).g.mul(source.roughness)
    : float(source.roughness)
  material.metalnessNode = metalnessMap
    ? texture(repeating(metalnessMap), at).b.mul(source.metalness)
    : float(source.metalness)
  if (normalMap) {
    material.normalNode = tiltedNormal(texture(repeating(normalMap), at).rgb, pattern)
  }
  return material
}

function patternInMeters() {
  const worn = attribute<"vec4">(WORN_SIZE_ATTRIBUTE, "vec4")
  const sides = vec4(worn.xyz, worn.yz.length())
  const across = attribute<"vec4">(ACROSS_ATTRIBUTE, "vec4").dot(sides)
  const upward = attribute<"vec4">(UPWARD_ATTRIBUTE, "vec4").dot(sides)
  const turned = worn.w.greaterThan(0.5)
  return varying(turned.select(vec2(upward, across.negate()), vec2(across, upward)))
}

function positionInMeters() {
  return varying(positionGeometry.mul(attribute<"vec4">(WORN_SIZE_ATTRIBUTE, "vec4").xyz))
}

function tiltedNormal(packed: Node<"vec3">, pattern: Node<"vec2">) {
  const alongX = positionView.dFdx()
  const alongY = positionView.dFdy()
  const patternX = pattern.dFdx()
  const patternY = pattern.dFdy()
  const besideY = alongY.cross(normalView)
  const besideX = normalView.cross(alongX)
  const tangent = besideY.mul(patternX.x).add(besideX.mul(patternY.x))
  const bitangent = besideY.mul(patternX.y).add(besideX.mul(patternY.y))
  const longest = tangent.dot(tangent).max(bitangent.dot(bitangent))
  const shrink = longest.equal(0).select(float(0), longest.inverseSqrt())
  const frame = mat3(tangent.mul(shrink), bitangent.mul(shrink), normalView)
  return frame.mul(packed.mul(2).sub(1)).normalize()
}

function repeating(map: Texture) {
  map.wrapS = RepeatWrapping
  map.wrapT = RepeatWrapping
  return map
}
