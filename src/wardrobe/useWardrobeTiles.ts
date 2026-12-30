import { useThree } from "@react-three/fiber"
import { useEffect } from "react"
import { AnimationMixer, Box3, type Camera, Group, type Object3D, Vector3 } from "three"
import type { WebGPURenderer } from "three/webgpu"
import { type AnimationClip } from "three"
import type { ExpressionName } from "@/animeFace/faceExpressions"
import { applyFaceTuning, type FaceTuning, useSharedFaceTuning } from "@/animeFace/faceTuning"
import { createHairLook } from "@/hair/hairLook"
import { useHairTuning } from "@/hair/useHairTuning"
import { useModel } from "@/models/useModel"
import { attachPlayerFace } from "@/player/playerFace"
import { dressPlayerModel, PLAYER_MODEL } from "@/player/playerModel"
import { CLIPS, clipNamed } from "@/playerAnimation/clips"
import { drawTiles } from "@/render/drawTiles"
import {
  EXPRESSION_CHOICES,
  type Hairstyle,
  HAIRSTYLES,
  type Outfit,
  OUTFITS,
  SHOES,
  type WardrobeChoice,
} from "./choices"
import { PlayerClothes } from "./PlayerClothes"
import { addWardrobeImage, pictureKey } from "./wardrobePanel"

const TILE_PIXELS = 192

const TILE_BACKDROP = "#cfa98a"

const TILE_ROOM = 0.72

const SAMPLE_HAIR_COLOR = "#6b4226"

const PLAIN_HAIR: Hairstyle = "low_cut"

const FROM_THE_FRONT = Math.PI + 0.25

const FROM_BEHIND = 0.15

const HEAD_BOUNDS = new Box3(new Vector3(-0.36, 0.9, -0.3), new Vector3(0.36, 1.62, 0.3))

const BODY_BOUNDS = new Box3(new Vector3(-0.4, 0.05, -0.2), new Vector3(0.4, 1.1, 0.2))

const FEET_BOUNDS = new Box3(new Vector3(-0.2, -0.04, -0.16), new Vector3(0.2, 0.26, 0.16))

const FACE_BOUNDS = new Box3(new Vector3(-0.32, 0.8, -0.24), new Vector3(0.32, 1.34, 0.24))

const FACE_SEEN_FROM = new Vector3(0.25, -0.2, 1).normalize()

const FACING_THE_CAMERA = Math.PI + 0.35

const STRAIGHT_AHEAD = { x: 0, y: 0 }

const SECONDS_TO_SETTLE = 1

const drawing = { started: false }

export function useWardrobeTiles() {
  const renderer = useThree((state) => state.gl) as unknown as WebGPURenderer
  const surroundings = useThree((state) => state.scene.environment)
  const camera = useThree((state) => state.camera)
  const { scene, animations } = useModel(PLAYER_MODEL)
  const tuning = useHairTuning()
  const faceTuning = useSharedFaceTuning()

  useEffect(() => {
    if (drawing.started || !faceTuning) return
    drawing.started = true
    const mannequin = createMannequin(scene, animations, faceTuning)
    mannequin.hairLook.apply(tuning)
    void drawTiles({
      renderer,
      surroundings,
      pixels: TILE_PIXELS,
      backdrop: TILE_BACKDROP,
      room: TILE_ROOM,
      subjects: [
        ...HAIRSTYLES.map((style: WardrobeChoice) => ({
          id: pictureKey("hair", style.id),
          bounds: HEAD_BOUNDS,
          model: () => mannequin.wear(style.id as Hairstyle, OUTFITS[0].id, style.seenFromBehind),
        })),
        ...EXPRESSION_CHOICES.map(({ id }) => ({
          id: pictureKey("expression", id),
          bounds: FACE_BOUNDS,
          seenFrom: FACE_SEEN_FROM,
          model: () => mannequin.showExpression(id, camera),
        })),
        ...OUTFITS.map(({ id }) => ({
          id: pictureKey("outfit", id),
          bounds: BODY_BOUNDS,
          model: () => mannequin.wear(PLAIN_HAIR, id),
        })),
        ...SHOES.map(({ id }) => ({
          id: pictureKey("shoes", id),
          bounds: FEET_BOUNDS,
          model: () => mannequin.wear(PLAIN_HAIR, OUTFITS[0].id),
        })),
      ],
      onDrawn: addWardrobeImage,
    }).then(mannequin.dispose)
  }, [renderer, surroundings, camera, scene, animations, tuning, faceTuning])
}

function createMannequin(scene: Object3D, clips: AnimationClip[], faceTuning: FaceTuning) {
  const model = dressPlayerModel(scene)
  const { face, head } = attachPlayerFace(model)
  applyFaceTuning(face, head, faceTuning)
  face.setAutoBlink(false)
  const clothes = new PlayerClothes(model)
  const hairLook = createHairLook()
  hairLook.dress(model)
  hairLook.setColor(SAMPLE_HAIR_COLOR)
  const mixer = new AnimationMixer(model)
  mixer.clipAction(clipNamed(clips, CLIPS.idle)).play()
  mixer.update(0)
  const stand = new Group()
  stand.add(model)

  function pose(hair: Hairstyle, outfit: Outfit, turn: number, withFace: boolean) {
    clothes.wear({ hair, outfit, shoes: SHOES[0].id })
    face.root.visible = withFace
    stand.rotation.y = turn
    stand.updateMatrixWorld(true)
    return stand
  }

  return {
    hairLook,
    wear(hair: Hairstyle, outfit: Outfit, fromBehind = false) {
      return pose(hair, outfit, fromBehind ? FROM_BEHIND : FROM_THE_FRONT, false)
    },
    showExpression(expression: ExpressionName, camera: Camera) {
      face.setExpression(expression)
      face.setLook(STRAIGHT_AHEAD)
      face.update(SECONDS_TO_SETTLE, camera)
      return pose(PLAIN_HAIR, OUTFITS[0].id, FACING_THE_CAMERA, true)
    },
    dispose() {
      hairLook.dispose()
      face.dispose()
    },
  }
}
