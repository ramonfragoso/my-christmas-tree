import { Color, Vector3 } from "three"
import { uniform } from "three/tsl"
import type { SkinColors } from "./skinColors"
import { type SkinSettings, SKIN_VIEWS, type SkinView, WARM_ZONE_IDS } from "./skinSettings"

const DARKEST_CHANNEL = 1e-4

function createZoneUniforms() {
  return { center: uniform(new Vector3()), radius: uniform(0), strength: uniform(0) }
}

export function createSkinUniforms() {
  return {
    skinColor: uniform(new Color()),
    shadowRatio: uniform(new Vector3(1, 1, 1)),
    terminatorRatio: uniform(new Vector3(1, 1, 1)),
    warmColor: uniform(new Color()),
    terminatorColor: uniform(new Color()),
    rimColor: uniform(new Color()),
    paintDetail: uniform(1),
    roughness: uniform(1),
    specular: uniform(1),
    wrap: uniform(0),
    softness: uniform(0),
    offset: uniform(0),
    terminatorWarmth: uniform(0),
    ambientWarmth: uniform(0),
    sphereNormalAmount: uniform(0),
    headCenter: uniform(new Vector3()),
    warmStrength: uniform(0),
    zones: WARM_ZONE_IDS.map(createZoneUniforms),
    aoStrength: uniform(0),
    aoTint: uniform(0),
    rimStrength: uniform(0),
    rimPower: uniform(1),
    rimLightDirOnly: uniform(0),
    towardKeyLight: uniform(new Vector3(0, 1, 0)),
    view: uniform(0),
  }
}

export type SkinUniforms = ReturnType<typeof createSkinUniforms>

export function showSkinSettings(
  uniforms: SkinUniforms,
  settings: SkinSettings,
  colors: SkinColors,
) {
  uniforms.skinColor.value.copy(colors.skin)
  ratioOf(uniforms.shadowRatio.value, colors.shadow, colors.skin)
  ratioOf(uniforms.terminatorRatio.value, colors.terminator, colors.skin)
  uniforms.warmColor.value.copy(colors.warm)
  uniforms.terminatorColor.value.copy(colors.terminator)
  uniforms.rimColor.value.copy(colors.rim)
  uniforms.paintDetail.value = settings.paintDetail
  uniforms.roughness.value = settings.roughness
  uniforms.specular.value = settings.specular
  uniforms.wrap.value = settings.wrap
  uniforms.softness.value = settings.softness
  uniforms.offset.value = settings.offset
  uniforms.terminatorWarmth.value = settings.terminatorWarmth
  uniforms.ambientWarmth.value = settings.ambientWarmth
  uniforms.sphereNormalAmount.value = settings.sphereNormalAmount
  uniforms.warmStrength.value = settings.warmStrength
  WARM_ZONE_IDS.forEach((id, index) => {
    uniforms.zones[index].radius.value = settings.zones[id].radius
    uniforms.zones[index].strength.value = settings.zones[id].strength
  })
  uniforms.aoStrength.value = settings.aoStrength
  uniforms.aoTint.value = settings.aoTint
  uniforms.rimStrength.value = settings.rimStrength
  uniforms.rimPower.value = settings.rimPower
  uniforms.rimLightDirOnly.value = settings.rimLightDirOnly ? 1 : 0
}

export function showSkinView(uniforms: SkinUniforms, view: SkinView) {
  uniforms.view.value = SKIN_VIEWS.indexOf(view)
}

export function ratioOf(target: Vector3, color: Color, base: Color) {
  return target.set(
    color.r / Math.max(base.r, DARKEST_CHANNEL),
    color.g / Math.max(base.g, DARKEST_CHANNEL),
    color.b / Math.max(base.b, DARKEST_CHANNEL),
  )
}
