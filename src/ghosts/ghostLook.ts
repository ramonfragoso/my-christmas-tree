import type { Material, Mesh, Object3D } from "three"
import { uniform } from "three/tsl"
import type { NodeMaterial } from "three/webgpu"
import { applyFaceTuning, type FaceTuning } from "@/animeFace/faceTuning"
import { createHairLook, type HairSettings } from "@/hair/hairLook"
import { fadeNearCameraAndBy } from "@/nearFade/nearFade"
import { attachPlayerFace } from "@/player/playerFace"
import { dressPlayerModel } from "@/player/playerModel"
import { PlayerSkin } from "@/skin/PlayerSkin"
import type { SkinSettings } from "@/skin/skinSettings"
import type { WornAppearance } from "@/wardrobe/parseAppearance"
import { PlayerClothes } from "@/wardrobe/PlayerClothes"

type GhostTunings = { face: FaceTuning; skin: SkinSettings; hair: HairSettings }

const PROGRAM_KEY = "ghostFade"

export type GhostLook = ReturnType<typeof createGhostLook>

export function createGhostLook(
  scene: Object3D,
  worn: WornAppearance,
  { face: faceTuning, skin: skinSettings, hair: hairSettings }: GhostTunings,
) {
  const share = uniform(0)
  const model = dressPlayerModel(scene)
  const { face, head, headCenter } = attachPlayerFace(model)
  applyFaceTuning(face, head, faceTuning)
  face.setExpression(worn.expression)
  const skin = new PlayerSkin(model, headCenter)
  skin.applySkinSettings({ ...skinSettings, skinColor: worn.skinColor })
  const hair = createHairLook()
  hair.dress(model)
  hair.apply(hairSettings)
  hair.setColor(worn.hairColor)
  new PlayerClothes(model).wear(worn)
  const copies = new Map<Material, Material>()

  function ghostly(material: Material) {
    if ((material as unknown as NodeMaterial).isNodeMaterial) {
      return fadeNearCameraAndBy(material, share, PROGRAM_KEY)
    }
    const known = copies.get(material)
    if (known) return known
    const copy = fadeNearCameraAndBy(material.clone(), share, PROGRAM_KEY)
    copies.set(material, copy)
    return copy
  }

  model.traverse((object) => {
    const mesh = object as Mesh
    if (!mesh.isMesh) return
    mesh.castShadow = false
    mesh.material = ghostly(mesh.material as Material)
  })

  return {
    model,
    share,
    face,
    update() {
      skin.update()
      hair.update()
    },
    dispose() {
      face.dispose()
      skin.dispose()
      hair.dispose()
      for (const copy of copies.values()) copy.dispose()
    },
  }
}
