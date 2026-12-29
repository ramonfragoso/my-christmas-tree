import { Box3, type BufferGeometry, EdgesGeometry, Vector3 } from "three"
import type { Piece, PieceShape } from "@/courses/course"
import { createPieceGeometries } from "@/courses/pieceShapes"
import { pieceMatrix } from "@/courses/usePieceInstances"

const CREASE_DEGREES = 20

let sharedEdges: Record<PieceShape, Vector3[]> | null = null

export function edgePointsOf(piece: Piece) {
  const matrix = pieceMatrix(piece)
  sharedEdges ??= createEdges()
  return sharedEdges[piece.shape].map((point) => point.clone().applyMatrix4(matrix))
}

export function boundsOf(pieces: readonly Piece[]) {
  return new Box3().setFromPoints(pieces.flatMap(edgePointsOf))
}

function createEdges() {
  const geometries = createPieceGeometries()
  const edges = {
    box: edgesOf(geometries.box),
    ramp: edgesOf(geometries.ramp),
    cylinder: edgesOf(geometries.cylinder),
  }
  for (const geometry of Object.values(geometries)) geometry.dispose()
  return edges
}

function edgesOf(geometry: BufferGeometry) {
  const points = new EdgesGeometry(geometry, CREASE_DEGREES).getAttribute("position")
  return Array.from({ length: points.count }, (_, index) =>
    new Vector3().fromBufferAttribute(points, index),
  )
}
