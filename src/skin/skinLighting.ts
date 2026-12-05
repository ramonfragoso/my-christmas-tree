import type { Texture } from "three"
import {
  BRDF_Lambert,
  diffuseColor,
  diffuseContribution,
  float,
  mix,
  normalView,
  smoothstep,
  texture,
  vec2,
  vec3,
} from "three/tsl"
import { LightingModel, type Node, type NodeBuilder, PhysicalLightingModel } from "three/webgpu"
import type { SkinUniforms } from "./skinUniforms"

type ReflectedLight = {
  directDiffuse: Node<"vec3">
  indirectDiffuse: Node<"vec3">
}

type DirectLight = {
  lightDirection: Node<"vec3">
  lightColor: Node<"vec3">
  reflectedLight: ReflectedLight
}

type DirectInput = Parameters<LightingModel["direct"]>[0]

type IndirectContext = {
  irradiance: Node<"vec3">
  iblIrradiance: Node<"vec3">
  ambientOcclusion: Node<"float">
  reflectedLight: ReflectedLight
}

const TERMINATOR_PEAK = 4

const HALF = 0.5

const RAMP_ROW = 0.5

const INVERSE_PI = 1 / Math.PI

function lambert(albedo: Node<"vec3">) {
  return BRDF_Lambert({ diffuseColor: albedo }) as unknown as Node<"vec3">
}

function lightOf(input: DirectInput) {
  return input as unknown as DirectLight
}

function terminatorBand(lit: Node<"float">, warmth: Node<"float">) {
  return lit.mul(lit.oneMinus()).mul(TERMINATOR_PEAK).mul(warmth)
}

function lightShadowSide(builder: NodeBuilder, skin: SkinUniforms) {
  const { irradiance, iblIrradiance, ambientOcclusion, reflectedLight } =
    builder.context as unknown as IndirectContext
  const shadowAlbedo = diffuseColor.rgb.mul(mix(vec3(1), skin.shadowRatio, skin.ambientWarmth))
  reflectedLight.indirectDiffuse.addAssign(irradiance.mul(lambert(shadowAlbedo)))
  reflectedLight.indirectDiffuse.addAssign(iblIrradiance.mul(INVERSE_PI).mul(shadowAlbedo))
  reflectedLight.indirectDiffuse.mulAssign(ambientOcclusion)
}

export class WrapLightingModel extends LightingModel {
  constructor(private readonly skin: SkinUniforms) {
    super()
  }

  direct(input: DirectInput) {
    const { lightDirection, lightColor, reflectedLight } = lightOf(input)
    const { wrap, softness, offset, terminatorWarmth, shadowRatio, terminatorRatio } = this.skin
    const wrapped = normalView.dot(lightDirection).add(wrap).div(wrap.add(1)).clamp()
    const lit = smoothstep(offset.sub(softness), offset.add(softness), wrapped)
    const albedo = diffuseColor.rgb
    const shaded = mix(albedo.mul(shadowRatio), albedo, lit)
    const tone = mix(shaded, albedo.mul(terminatorRatio), terminatorBand(lit, terminatorWarmth))
    reflectedLight.directDiffuse.addAssign(lightColor.mul(wrapped).mul(lambert(tone)))
  }

  indirect(builder: NodeBuilder) {
    lightShadowSide(builder, this.skin)
  }
}

export class TerminatorLightingModel extends PhysicalLightingModel {
  constructor(private readonly skin: SkinUniforms) {
    super()
  }

  direct(input: DirectInput, builder: NodeBuilder) {
    super.direct(input, builder)
    const { softness, terminatorWarmth, shadowRatio, terminatorRatio } = this.skin
    const { lightDirection, lightColor, reflectedLight } = lightOf(input)
    const facing = normalView.dot(lightDirection).clamp()
    const lit = smoothstep(0, softness, facing)
    const tint = mix(
      mix(shadowRatio, vec3(1), lit),
      terminatorRatio,
      terminatorBand(lit, terminatorWarmth),
    )
    reflectedLight.directDiffuse.addAssign(
      facing.mul(lightColor).mul(lambert(diffuseContribution.mul(tint.sub(1)))),
    )
  }
}

export class RampLightingModel extends LightingModel {
  constructor(
    private readonly skin: SkinUniforms,
    private readonly ramp: Texture,
  ) {
    super()
  }

  direct(input: DirectInput) {
    const { lightDirection, lightColor, reflectedLight } = lightOf(input)
    const across = normalView.dot(lightDirection).mul(HALF).add(HALF)
    const tone = texture(this.ramp, vec2(across, float(RAMP_ROW))).rgb
    reflectedLight.directDiffuse.addAssign(tone.mul(lightColor).mul(lambert(diffuseColor.rgb)))
  }

  indirect(builder: NodeBuilder) {
    lightShadowSide(builder, this.skin)
  }
}
