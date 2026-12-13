import type { DataTexture, Side } from "three"
import { specularColor, specularColorBlended, specularF90, vec3 } from "three/tsl"
import {
  MeshStandardNodeMaterial,
  MeshToonNodeMaterial,
  type Node,
  NodeMaterial,
} from "three/webgpu"
import { fadeWithPlayer } from "@/nearFade/nearFade"
import { RampLightingModel, TerminatorLightingModel, WrapLightingModel } from "./skinLighting"
import type { SkinNodes } from "./skinNodes"
import type { SkinMode } from "./skinSettings"
import type { SkinUniforms } from "./skinUniforms"

const DIELECTRIC_REFLECTANCE = 0.04

type LitNodeMaterial = NodeMaterial & { emissiveNode: Node | null }

type ToonLightingModelType = ReturnType<MeshToonNodeMaterial["setupLightingModel"]>

class SkinWrapMaterial extends NodeMaterial {
  constructor(private readonly skin: SkinUniforms) {
    super()
    this.lights = true
  }

  setupLightingModel() {
    return new WrapLightingModel(this.skin)
  }
}

class SkinPbrMaterial extends MeshStandardNodeMaterial {
  constructor(private readonly skin: SkinUniforms) {
    super()
  }

  setupLightingModel() {
    return new TerminatorLightingModel(this.skin)
  }

  setupSpecular() {
    const reflectance = vec3(DIELECTRIC_REFLECTANCE).mul(this.skin.specular)
    specularColor.assign(reflectance)
    specularColorBlended.assign(reflectance)
    specularF90.assign(1)
  }
}

class SkinToonMaterial extends MeshToonNodeMaterial {
  constructor(
    private readonly skin: SkinUniforms,
    private readonly ramp: DataTexture,
  ) {
    super()
    this.gradientMap = ramp
  }

  setupLightingModel() {
    return new RampLightingModel(this.skin, this.ramp) as unknown as ToonLightingModelType
  }
}

export function createSkinMaterials(
  uniforms: SkinUniforms,
  nodes: SkinNodes,
  ramp: DataTexture,
  side: Side,
): Record<SkinMode, NodeMaterial> {
  const pbr = new SkinPbrMaterial(uniforms)
  pbr.roughnessNode = uniforms.roughness
  pbr.metalness = 0
  const materials: Record<SkinMode, LitNodeMaterial> = {
    Wrap: Object.assign(new SkinWrapMaterial(uniforms), { emissiveNode: null }),
    PBR: pbr,
    "Toon ramp": Object.assign(new SkinToonMaterial(uniforms, ramp), { emissiveNode: null }),
  }
  for (const [mode, material] of Object.entries(materials)) {
    material.name = `skin (${mode})`
    material.side = side
    material.colorNode = nodes.albedo
    material.normalNode = nodes.normal
    material.emissiveNode = nodes.rim
    material.outputNode = nodes.output
    fadeWithPlayer(material)
  }
  return materials
}
