import { useLoader } from "@react-three/fiber"
import { useLayoutEffect, useMemo } from "react"
import { MeshPhysicalMaterial, RepeatWrapping, type Texture, TextureLoader } from "three"
import { FOLIAGE_TEXTURES } from "./treeModel"
import { useFoliageTuning } from "./useFoliageTuning"

type FoliageTuning = ReturnType<typeof useFoliageTuning>

type FoliageTextures = {
  color: Texture
  height: Texture
  normal: Texture
  occlusion: Texture
  roughness: Texture
}

const TEXTURE_CENTER = 0.5

export function useFoliage() {
  const loaded = useLoader(TextureLoader, FOLIAGE_TEXTURES)
  const foliage = useFoliageTuning()
  const textures = useMemo(() => repeatingTextures(loaded), [loaded])
  const material = useMemo(() => foliageMaterialOf(textures), [textures])

  useLayoutEffect(() => {
    repeatTextures(textures, foliage)
    material.setValues(surfaceOf(foliage))
    material.normalScale.setScalar(foliage.normalScale)
    material.needsUpdate = true
  }, [material, textures, foliage])

  return material
}

function repeatingTextures([color, height, normal, occlusion, roughness]: Texture[]) {
  const textures = {
    color,
    height,
    normal,
    occlusion,
    roughness,
  }
  for (const texture of Object.values(textures)) {
    texture.wrapS = RepeatWrapping
    texture.wrapT = RepeatWrapping
  }
  height.center.set(TEXTURE_CENTER, TEXTURE_CENTER)
  return textures
}

function foliageMaterialOf(textures: FoliageTextures) {
  return new MeshPhysicalMaterial({
    map: textures.color,
    aoMap: textures.occlusion,
    normalMap: textures.normal,
    roughnessMap: textures.roughness,
    displacementMap: textures.height,
  })
}

function repeatTextures(textures: FoliageTextures, foliage: FoliageTuning) {
  const repeatX = foliage.repeatX / foliage.mapScale
  const repeatY = foliage.repeatY / foliage.mapScale
  const repeat = (texture: Texture, scale: number) => {
    texture.repeat.set(repeatX / scale, repeatY / scale)
    texture.offset.set(0, 0)
    texture.updateMatrix()
    texture.needsUpdate = true
  }
  repeat(textures.color, foliage.colorMapScale)
  repeat(textures.occlusion, foliage.aoMapScale)
  repeat(textures.height, foliage.displacementMapScale)
  repeat(textures.normal, foliage.normalMapScale)
  repeat(textures.roughness, foliage.roughnessMapScale)
}

function surfaceOf(foliage: FoliageTuning) {
  return {
    aoMapIntensity: foliage.aoMapIntensity,
    displacementScale: foliage.displacementScale,
    transparent: foliage.transparent,
    opacity: foliage.opacity,
    color: foliage.color,
    emissive: foliage.emissive,
    roughness: foliage.roughness,
    metalness: foliage.metalness,
    ior: foliage.ior,
    reflectivity: foliage.reflectivity,
    iridescence: foliage.iridescence,
    iridescenceIOR: foliage.iridescenceIOR,
    sheen: foliage.sheen,
    sheenColor: foliage.sheenColor,
    sheenRoughness: foliage.sheenRoughness,
    clearcoat: foliage.clearcoat,
    clearcoatRoughness: foliage.clearcoatRoughness,
    specularIntensity: foliage.specularIntensity,
    specularColor: foliage.specularColor,
    flatShading: foliage.flatShading,
  }
}
