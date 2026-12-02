import { Box3, type BufferGeometry, Matrix4, Vector3, type Vector3Tuple } from "three"

export const FLOOR_TILES_PER_SIDE = 10

const FIRST_TILE = -Math.floor(FLOOR_TILES_PER_SIDE / 2)

const LAST_TILE = FIRST_TILE + FLOOR_TILES_PER_SIDE - 1

const COLLIDER_DEPTH = 1

export type FloorSlab = { center: Vector3Tuple; halfSize: Vector3Tuple }

export function floorTileMatrices(geometry: BufferGeometry) {
  const tileSize = tileBoundsOf(geometry).getSize(new Vector3())
  const matrices: Matrix4[] = []
  for (let row = FIRST_TILE; row <= LAST_TILE; row++) {
    for (let column = FIRST_TILE; column <= LAST_TILE; column++) {
      matrices.push(new Matrix4().makeTranslation(column * tileSize.x, 0, row * tileSize.z))
    }
  }
  return matrices
}

export function floorSlab(geometry: BufferGeometry): FloorSlab {
  const tile = tileBoundsOf(geometry)
  const tileSize = tile.getSize(new Vector3())
  const minX = FIRST_TILE * tileSize.x + tile.min.x
  const maxX = LAST_TILE * tileSize.x + tile.max.x
  const minZ = FIRST_TILE * tileSize.z + tile.min.z
  const maxZ = LAST_TILE * tileSize.z + tile.max.z
  return {
    center: [(minX + maxX) / 2, tile.max.y - COLLIDER_DEPTH / 2, (minZ + maxZ) / 2],
    halfSize: [(maxX - minX) / 2, COLLIDER_DEPTH / 2, (maxZ - minZ) / 2],
  }
}

function tileBoundsOf(geometry: BufferGeometry) {
  geometry.computeBoundingBox()
  return geometry.boundingBox as Box3
}
