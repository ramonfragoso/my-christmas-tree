import { Color, type Texture } from "three"
import {
  attribute,
  cameraViewMatrix,
  clamp,
  distance,
  dot,
  float,
  luminance,
  max,
  mix,
  normalize,
  normalView,
  output,
  positionViewDirection,
  positionWorld,
  pow,
  saturate,
  select,
  smoothstep,
  texture,
  uniform,
  uv,
  vec3,
  vec4,
} from "three/tsl"
import type { Node } from "three/webgpu"
import { AUTHORED_SKIN_COLOR, SKIN_VIEWS, type SkinView } from "./skinSettings"
import type { SkinUniforms } from "./skinUniforms"

export type SkinNodes = {
  albedo: Node<"vec3">
  normal: Node<"vec3">
  rim: Node<"vec3">
  output: Node<"vec4">
  shadowRatio: SkinUniforms["shadowRatio"]
  terminatorRatio: SkinUniforms["terminatorRatio"]
}

export const SPHERE_NORMALS_FLAG = "skinSphereNormals"

const AO_ATTRIBUTE = "color"

const DARKEST_PAINT = 0.4

const BRIGHTEST_PAINT = 1.3

const RIM_LIT_FROM = -0.1

const RIM_LIT_TO = 0.4

const HALF = 0.5

const authoredLuminance = luminanceOf(new Color(AUTHORED_SKIN_COLOR))

export function buildSkinNodes(uniforms: SkinUniforms, paint: Texture | null): SkinNodes {
  const isView = (view: SkinView) => uniforms.view.equal(SKIN_VIEWS.indexOf(view))
  const warmth = warmZoneCoverage(uniforms)
  const base = mix(uniforms.skinColor, uniforms.warmColor, warmth).mul(paintDetail(uniforms, paint))
  const occlusion = saturate(
    float(1).sub(float(1).sub(attribute(AO_ATTRIBUTE, "vec4").x).mul(uniforms.aoStrength)),
  )
  const occludedToBlack = base.mul(occlusion)
  const occludedToShadow = mix(base.mul(uniforms.shadowRatio), base, occlusion)
  const albedo = mix(occludedToBlack, occludedToShadow, uniforms.aoTint)
  const normal = sphereBlendedNormal(uniforms)
  const debugColor = select(
    isView("albedo only"),
    albedo,
    select(isView("AO only"), vec3(occlusion), normalView.mul(HALF).add(HALF)),
  )
  const showsDebug = isView("albedo only").or(isView("AO only")).or(isView("normals"))

  return {
    albedo: select(isView("lighting only"), vec3(1), albedo),
    normal,
    rim: rimLight(uniforms),
    output: select(showsDebug, vec4(debugColor, 1), output),
    shadowRatio: uniforms.shadowRatio,
    terminatorRatio: uniforms.terminatorRatio,
  }
}

function paintDetail(uniforms: SkinUniforms, paint: Texture | null) {
  if (!paint) return float(1)
  const painted = luminance(texture(paint, uv()).rgb).div(authoredLuminance)
  return mix(float(1), clamp(painted, DARKEST_PAINT, BRIGHTEST_PAINT), uniforms.paintDetail)
}

function warmZoneCoverage(uniforms: SkinUniforms) {
  let coverage: Node<"float"> = float(0)
  for (const zone of uniforms.zones) {
    const inside = float(1).sub(smoothstep(0, zone.radius, distance(positionWorld, zone.center)))
    coverage = max(coverage, inside.mul(zone.strength))
  }
  return saturate(coverage.mul(uniforms.warmStrength))
}

function sphereBlendedNormal(uniforms: SkinUniforms) {
  const onHead = uniform(0).onObjectUpdate(({ object }) =>
    object?.userData[SPHERE_NORMALS_FLAG] ? 1 : 0,
  )
  const fromCenter = positionWorld.sub(uniforms.headCenter).normalize()
  const sphereNormal = cameraViewMatrix.mul(vec4(fromCenter, 0)).xyz.normalize()
  return normalize(mix(normalView, sphereNormal, uniforms.sphereNormalAmount.mul(onHead)))
}

function rimLight(uniforms: SkinUniforms) {
  const facing = saturate(dot(normalView, positionViewDirection))
  const fresnel = pow(float(1).sub(facing), uniforms.rimPower)
  const towardKeyLight = cameraViewMatrix.mul(vec4(uniforms.towardKeyLight, 0)).xyz.normalize()
  const litSide = smoothstep(RIM_LIT_FROM, RIM_LIT_TO, dot(normalView, towardKeyLight))
  const mask = mix(float(1), litSide, uniforms.rimLightDirOnly)
  return uniforms.rimColor.mul(fresnel).mul(uniforms.rimStrength).mul(mask)
}

function luminanceOf(color: Color) {
  const LUMA_RED = 0.2126
  const LUMA_GREEN = 0.7152
  const LUMA_BLUE = 0.0722
  return color.r * LUMA_RED + color.g * LUMA_GREEN + color.b * LUMA_BLUE
}
