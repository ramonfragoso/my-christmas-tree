import {
  Color,
  DirectionalLight,
  HemisphereLight,
  InstancedMesh,
  OrthographicCamera,
  RenderTarget,
  Scene,
  SRGBColorSpace,
  type Texture,
  WebGPUCoordinateSystem,
} from "three"
import type { WebGPURenderer } from "three/webgpu"
import type { Piece } from "@/courses/course"
import { createPieceGeometries } from "@/courses/pieceShapes"
import { pieceMatrix } from "@/courses/usePieceInstances"
import { withWornSizes, writeWornSize } from "@/courses/wornSizes"
import { valueStore } from "@/events/valueStore"
import { type SurfaceId, SURFACES } from "@/surfaces/surfaceNames"
import type { SurfaceMaterials } from "@/surfaces/useSurfaceMaterials"

export type SurfaceTiles = Partial<Record<SurfaceId, string>>

const TILE_PIXELS = 128

const TILES_ACROSS = 4

const TILES_DOWN = Math.ceil(SURFACES.length / TILES_ACROSS)

const SHOWN_METERS = 3

const BYTES_PER_PIXEL = 4

const CAMERA_DISTANCE = 10

const BACKDROP = new Color("#101010")

const tilesStore = valueStore<SurfaceTiles>({})

export const useSurfaceTileImages = tilesStore.use

export async function drawSurfaceTiles(
  renderer: WebGPURenderer,
  materials: SurfaceMaterials,
  surroundings: Texture | null,
) {
  const width = TILES_ACROSS * TILE_PIXELS
  const height = TILES_DOWN * TILE_PIXELS
  const sheet = new RenderTarget(width, height, { colorSpace: SRGBColorSpace })
  const geometries = createPieceGeometries()
  const scene = litScene(surroundings)

  SURFACES.forEach(({ id }, index) => {
    const geometry = withWornSizes(geometries.box, 1)
    const tile = new InstancedMesh(geometry, materials(id), 1)
    const piece = tilePiece(id, index)
    tile.setMatrixAt(0, pieceMatrix(piece))
    writeWornSize(geometry, 0, piece)
    scene.add(tile)
  })

  const before = renderer.getRenderTarget()
  renderer.setRenderTarget(sheet)
  renderer.render(scene, cameraOverTiles())
  renderer.setRenderTarget(before)
  const pixels = await renderer.readRenderTargetPixelsAsync(sheet, 0, 0, width, height)

  const topRowFirst = renderer.coordinateSystem === WebGPUCoordinateSystem
  tilesStore.set(cutTiles(new Uint8ClampedArray(pixels.buffer as ArrayBuffer), topRowFirst))

  for (const tile of scene.children) {
    if (!(tile instanceof InstancedMesh)) continue
    tile.geometry.dispose()
    tile.dispose()
  }
  for (const geometry of Object.values(geometries)) geometry.dispose()
  sheet.dispose()
}

function litScene(surroundings: Texture | null) {
  const scene = new Scene()
  scene.background = BACKDROP
  scene.environment = surroundings
  const key = new DirectionalLight("#ffffff", 2.5)
  key.position.set(-3, 5, 6)
  scene.add(key, new HemisphereLight("#ffffff", "#8a8a8a", 2))
  return scene
}

function tilePiece(surface: SurfaceId, index: number): Piece {
  const column = index % TILES_ACROSS
  const row = Math.floor(index / TILES_ACROSS)
  return {
    shape: "box",
    position: [(column + 0.5) * SHOWN_METERS, -(row + 0.5) * SHOWN_METERS, 0],
    rotation: [0, 0, 0],
    size: [SHOWN_METERS, SHOWN_METERS, 1],
    surface,
  }
}

function cameraOverTiles() {
  const camera = new OrthographicCamera(
    0,
    TILES_ACROSS * SHOWN_METERS,
    0,
    -TILES_DOWN * SHOWN_METERS,
    0.1,
    CAMERA_DISTANCE * 2,
  )
  camera.position.z = CAMERA_DISTANCE
  return camera
}

function cutTiles(pixels: Uint8ClampedArray, topRowFirst: boolean) {
  const canvas = document.createElement("canvas")
  canvas.width = TILE_PIXELS
  canvas.height = TILE_PIXELS
  const drawing = canvas.getContext("2d")
  const tiles: SurfaceTiles = {}
  if (!drawing) return tiles
  SURFACES.forEach(({ id }, index) => {
    const image = drawing.createImageData(TILE_PIXELS, TILE_PIXELS)
    for (let line = 0; line < TILE_PIXELS; line += 1) {
      const start = lineStart(index, line, topRowFirst)
      const end = start + TILE_PIXELS * BYTES_PER_PIXEL
      image.data.set(pixels.subarray(start, end), line * TILE_PIXELS * BYTES_PER_PIXEL)
    }
    drawing.putImageData(image, 0, 0)
    tiles[id] = canvas.toDataURL()
  })
  return tiles
}

function lineStart(index: number, line: number, topRowFirst: boolean) {
  const column = index % TILES_ACROSS
  const fromTop = Math.floor(index / TILES_ACROSS) * TILE_PIXELS + line
  const row = topRowFirst ? fromTop : TILES_DOWN * TILE_PIXELS - 1 - fromTop
  return (row * TILES_ACROSS + column) * TILE_PIXELS * BYTES_PER_PIXEL
}
