import { useEffect, useMemo } from "react"
import type { BufferGeometry } from "three"
import { MeshStandardNodeMaterial } from "three/webgpu"
import { type Piece, PIECE_SHAPES, type PieceShape } from "./course"
import { createPieceGeometries } from "./pieceShapes"
import { type PickPiece, usePieceInstances } from "./usePieceInstances"

type CoursePiecesProps = {
  pieces: readonly Piece[]
  highlighted?: number | null
  onPick?: PickPiece
}

type ShapeInstancesProps = {
  shape: PieceShape
  geometry: BufferGeometry
  material: MeshStandardNodeMaterial
  pieces: readonly Piece[]
  highlighted: number | null
  onPick?: PickPiece
}

export function CoursePieces({ pieces, highlighted = null, onPick }: CoursePiecesProps) {
  const geometries = useMemo(createPieceGeometries, [])
  const material = useMemo(() => new MeshStandardNodeMaterial(), [])

  useEffect(
    () => () => {
      for (const geometry of Object.values(geometries)) geometry.dispose()
      material.dispose()
    },
    [geometries, material],
  )

  return PIECE_SHAPES.map((shape) => (
    <ShapeInstances
      key={shape}
      shape={shape}
      geometry={geometries[shape]}
      material={material}
      pieces={pieces}
      highlighted={highlighted}
      onPick={onPick}
    />
  ))
}

function ShapeInstances({
  shape,
  geometry,
  material,
  pieces,
  highlighted,
  onPick,
}: ShapeInstancesProps) {
  const { mesh, capacity, pick } = usePieceInstances(shape, pieces, highlighted, onPick)

  return (
    <instancedMesh
      key={capacity}
      ref={mesh}
      args={[geometry, material, capacity]}
      dispose={null}
      castShadow
      receiveShadow
      onClick={pick}
    />
  )
}
