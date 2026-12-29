import type { ThreeEvent } from "@react-three/fiber"
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef } from "react"
import {
  type BufferGeometry,
  Color,
  Euler,
  type InstancedMesh,
  MathUtils,
  Matrix4,
  Quaternion,
  Vector3,
} from "three"
import type { SurfaceId } from "@/surfaces/surfaceNames"
import type { Piece, PieceShape } from "./course"
import { withWornSizes, writeWornSize } from "./wornSizes"

export type PickPiece = (index: number, event: ThreeEvent<MouseEvent>) => void

type PieceInstances = {
  shape: PieceShape
  surface?: SurfaceId
  geometry: BufferGeometry
  pieces: readonly Piece[]
  onPick?: PickPiece
}

const CAPACITY_STEP = 32

const SHADES = ["#55595e", "#6c7177"]

const matrix = new Matrix4()

const turn = new Quaternion()

const angles = new Euler()

const position = new Vector3()

const scale = new Vector3()

const shade = new Color()

export function usePieceInstances({ shape, surface, geometry, pieces, onPick }: PieceInstances) {
  const mesh = useRef<InstancedMesh>(null!)
  const owners = useMemo(
    () =>
      pieces.flatMap((piece, index) =>
        piece.shape === shape && piece.surface === surface ? [index] : [],
      ),
    [pieces, shape, surface],
  )
  const capacity = Math.max(CAPACITY_STEP, Math.ceil(owners.length / CAPACITY_STEP) * CAPACITY_STEP)
  const sized = useMemo(() => withWornSizes(geometry, capacity), [geometry, capacity])

  useEffect(() => () => sized.dispose(), [sized])

  useLayoutEffect(() => {
    const instances = mesh.current
    owners.forEach((pieceIndex, instance) => {
      const piece = pieces[pieceIndex]
      instances.setMatrixAt(instance, pieceMatrix(piece))
      writeWornSize(sized, instance, piece)
      if (!surface) instances.setColorAt(instance, shadeOf(piece, pieceIndex))
    })
    if (!surface && owners.length === 0) instances.setColorAt(0, shade.set(SHADES[0]))
    instances.count = owners.length
    instances.instanceMatrix.needsUpdate = true
    if (instances.instanceColor) instances.instanceColor.needsUpdate = true
    instances.computeBoundingBox()
    instances.computeBoundingSphere()
  }, [pieces, owners, surface, sized])

  const pick = useCallback(
    (event: ThreeEvent<MouseEvent>) => {
      event.stopPropagation()
      if (event.instanceId === undefined || !onPick) return
      onPick(owners[event.instanceId], event)
    },
    [owners, onPick],
  )

  return {
    mesh,
    sized,
    capacity,
    pick: onPick ? pick : undefined,
  }
}

export function pieceMatrix({ shape, position: at, rotation, size }: Piece) {
  angles.set(
    MathUtils.degToRad(rotation[0]),
    MathUtils.degToRad(rotation[1]),
    MathUtils.degToRad(rotation[2]),
  )
  turn.setFromEuler(angles)
  scale.fromArray(size)
  if (shape === "cylinder") scale.z = scale.x
  return matrix.compose(position.fromArray(at), turn, scale)
}

function shadeOf(piece: Piece, index: number) {
  return shade.set(piece.shade ?? SHADES[index % SHADES.length])
}
