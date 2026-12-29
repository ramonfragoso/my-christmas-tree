import { Group, Mesh, type Texture } from "three"
import { MeshStandardNodeMaterial, type WebGPURenderer } from "three/webgpu"
import { createPieceGeometries } from "@/courses/pieceShapes"
import { valueStore } from "@/events/valueStore"
import { lookOf } from "@/props/propModels"
import { type PropLooks, shownPartsOf } from "@/props/usePropLooks"
import { drawTiles } from "@/render/drawTiles"
import { ADD_CHOICES, type AddChoice, choiceProp } from "./addPicker"
import { NEW_PIECE_SIZE } from "./pieceEditing"
import type { StandInPart } from "./plungerStandIn"

export type ModelTiles = Record<string, string>

type Drawing = {
  looks: PropLooks
  plunger: readonly StandInPart[]
  pieceGeometries: ReturnType<typeof createPieceGeometries>
  grey: MeshStandardNodeMaterial
}

const TILE_PIXELS = 128

const BACKDROP = "#16181a"

const GREY = "#6c7177"

const tilesStore = valueStore<ModelTiles>({})

export const useModelTileImages = tilesStore.use

export async function drawModelTiles(
  renderer: WebGPURenderer,
  looks: PropLooks,
  plunger: readonly StandInPart[],
  surroundings: Texture | null,
) {
  const drawing: Drawing = {
    looks,
    plunger,
    pieceGeometries: createPieceGeometries(),
    grey: new MeshStandardNodeMaterial({ color: GREY }),
  }
  const tiles: ModelTiles = {}
  await drawTiles({
    renderer,
    surroundings,
    pixels: TILE_PIXELS,
    backdrop: BACKDROP,
    subjects: ADD_CHOICES.map((choice) => ({
      id: choice.id,
      model: () => modelOf(choice, drawing),
    })),
    onDrawn(id, image) {
      tiles[id] = image
      tilesStore.set({ ...tiles })
    },
  })
  for (const geometry of Object.values(drawing.pieceGeometries)) geometry.dispose()
  drawing.grey.dispose()
}

function modelOf(choice: AddChoice, { looks, plunger, pieceGeometries, grey }: Drawing) {
  const model = new Group()
  if (choice.shape) {
    const piece = new Mesh(pieceGeometries[choice.shape], grey)
    piece.scale.fromArray(NEW_PIECE_SIZE[choice.shape])
    model.add(piece)
    return model
  }
  const prop = choiceProp(choice)
  if (!prop) return model
  const parts: readonly StandInPart[] =
    prop.kind === "plunger" ? plunger : shownPartsOf(looks[lookOf(prop)])
  for (const { geometry, material, offset } of parts) {
    const mesh = new Mesh(geometry, material)
    if (offset) mesh.applyMatrix4(offset)
    model.add(mesh)
  }
  return model
}
