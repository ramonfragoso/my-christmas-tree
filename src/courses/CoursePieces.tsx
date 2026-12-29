import { useEffect, useMemo } from "react"
import type { BufferGeometry, Material } from "three"
import { MeshStandardNodeMaterial } from "three/webgpu"
import { SURFACES, type SurfaceId } from "@/surfaces/surfaceNames"
import { useSurfaceMaterials } from "@/surfaces/useSurfaceMaterials"
import { type Piece, PIECE_SHAPES, type PieceShape } from "./course"
import { createPieceGeometries } from "./pieceShapes"
import { type PickPiece, usePieceInstances } from "./usePieceInstances"

type CoursePiecesProps = { pieces: readonly Piece[]; onPick?: PickPiece }

type ShapeInstancesProps = {
  shape: PieceShape
  surface?: SurfaceId
  geometry: BufferGeometry
  material: Material
  pieces: readonly Piece[]
  onPick?: PickPiece
}

export function CoursePieces({ pieces, onPick }: CoursePiecesProps) {
  const geometries = useMemo(createPieceGeometries, [])
  const grey = useMemo(() => new MeshStandardNodeMaterial(), [])
  const surfaceMaterial = useSurfaceMaterials()

  useEffect(
    () => () => {
      for (const geometry of Object.values(geometries)) geometry.dispose()
      grey.dispose()
    },
    [geometries, grey],
  )

  return PIECE_SHAPES.map((shape) => (
    <group key={shape}>
      <ShapeInstances
        shape={shape}
        geometry={geometries[shape]}
        material={grey}
        pieces={pieces}
        onPick={onPick}
      />
      {surfacesWornBy(shape, pieces).map((surface) => (
        <ShapeInstances
          key={surface}
          shape={shape}
          surface={surface}
          geometry={geometries[shape]}
          material={surfaceMaterial(surface)}
          pieces={pieces}
          onPick={onPick}
        />
      ))}
    </group>
  ))
}

function ShapeInstances({
  shape,
  surface,
  geometry,
  material,
  pieces,
  onPick,
}: ShapeInstancesProps) {
  const { mesh, sized, capacity, pick } = usePieceInstances({
    shape,
    surface,
    geometry,
    pieces,
    onPick,
  })

  return (
    <instancedMesh
      key={capacity}
      ref={mesh}
      args={[sized, material, capacity]}
      dispose={null}
      castShadow
      receiveShadow
      onClick={pick}
    />
  )
}

function surfacesWornBy(shape: PieceShape, pieces: readonly Piece[]) {
  const worn = new Set(pieces.map((piece) => (piece.shape === shape ? piece.surface : undefined)))
  return SURFACES.flatMap(({ id }) => (worn.has(id) ? [id] : []))
}
