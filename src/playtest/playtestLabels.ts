import { BufferAttribute, BufferGeometry, CanvasTexture, SRGBColorSpace } from "three"
import type { PlaytestLabel } from "./playtestPieces"

const CELL_WIDTH = 512

const CELL_HEIGHT = 128

const COLUMNS = 4

const FONT = "bold 72px sans-serif"

const INK = "#ffffff"

const LABEL_WIDTH = 2

const LABEL_DEPTH = LABEL_WIDTH * (CELL_HEIGHT / CELL_WIDTH)

const ABOVE_FLOOR = 0.02

const CORNERS_PER_LABEL = 4

const TRIANGLE_CORNERS_PER_LABEL = 6

export function createLabelAtlas(labels: readonly PlaytestLabel[]) {
  const rows = Math.ceil(labels.length / COLUMNS)
  const canvas = document.createElement("canvas")
  canvas.width = CELL_WIDTH * COLUMNS
  canvas.height = CELL_HEIGHT * rows
  const context = canvas.getContext("2d")!
  context.font = FONT
  context.fillStyle = INK
  context.textAlign = "center"
  context.textBaseline = "middle"
  labels.forEach(({ text }, index) => {
    const column = index % COLUMNS
    const row = Math.floor(index / COLUMNS)
    context.fillText(text, (column + 0.5) * CELL_WIDTH, (row + 0.5) * CELL_HEIGHT)
  })
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return { texture, geometry: labelGeometry(labels, rows) }
}

function labelGeometry(labels: readonly PlaytestLabel[], rows: number) {
  const positions = new Float32Array(labels.length * CORNERS_PER_LABEL * 3)
  const uvs = new Float32Array(labels.length * CORNERS_PER_LABEL * 2)
  const indices = new Uint16Array(labels.length * TRIANGLE_CORNERS_PER_LABEL)
  labels.forEach(({ at: [x, y, z] }, index) => {
    const left = x - LABEL_WIDTH / 2
    const right = x + LABEL_WIDTH / 2
    const far = z - LABEL_DEPTH / 2
    const near = z + LABEL_DEPTH / 2
    const height = y + ABOVE_FLOOR
    const corner = index * CORNERS_PER_LABEL
    positions.set(
      [left, height, near, right, height, near, right, height, far, left, height, far],
      corner * 3,
    )
    const u0 = (index % COLUMNS) / COLUMNS
    const u1 = u0 + 1 / COLUMNS
    const v1 = 1 - Math.floor(index / COLUMNS) / rows
    const v0 = v1 - 1 / rows
    uvs.set([u0, v0, u1, v0, u1, v1, u0, v1], corner * 2)
    indices.set(
      [corner, corner + 1, corner + 2, corner, corner + 2, corner + 3],
      index * TRIANGLE_CORNERS_PER_LABEL,
    )
  })
  const geometry = new BufferGeometry()
  geometry.setAttribute("position", new BufferAttribute(positions, 3))
  geometry.setAttribute("uv", new BufferAttribute(uvs, 2))
  geometry.setIndex(new BufferAttribute(indices, 1))
  geometry.computeBoundingSphere()
  return geometry
}
