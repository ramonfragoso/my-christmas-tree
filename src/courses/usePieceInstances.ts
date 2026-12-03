import type { ThreeEvent } from "@react-three/fiber"
import { useCallback, useLayoutEffect, useMemo, useRef } from "react"
import { Color, Euler, type InstancedMesh, MathUtils, Matrix4, Quaternion, Vector3 } from "three"
import type { Piece, PieceShape } from "./course"

export type PickPiece = (index: number) => void

const CAPACITY_STEP = 32

const SHADES = ["#55595e", "#6c7177"]

const HIGHLIGHT = "#d9a441"

const NONE = -1

const matrix = new Matrix4()

const turn = new Quaternion()

const angles = new Euler()

const position = new Vector3()

const scale = new Vector3()

const shade = new Color()

export function usePieceInstances(
  shape: PieceShape,
  pieces: readonly Piece[],
  highlighted: number | null,
  onPick: PickPiece | undefined,
) {
  const mesh = useRef<InstancedMesh>(null!)
  const owners = useMemo(
    () => pieces.flatMap((piece, index) => (piece.shape === shape ? [index] : [])),
    [pieces, shape],
  )
  const capacity = Math.max(CAPACITY_STEP, Math.ceil(owners.length / CAPACITY_STEP) * CAPACITY_STEP)

  useLayoutEffect(() => {
    const instances = mesh.current
    owners.forEach((pieceIndex, instance) => {
      const piece = pieces[pieceIndex]
      instances.setMatrixAt(instance, pieceMatrix(piece))
      instances.setColorAt(instance, shadeOf(piece, pieceIndex, highlighted ?? NONE))
    })
    if (owners.length === 0) instances.setColorAt(0, shade.set(SHADES[0]))
    instances.count = owners.length
    instances.instanceMatrix.needsUpdate = true
    if (instances.instanceColor) instances.instanceColor.needsUpdate = true
    instances.computeBoundingBox()
    instances.computeBoundingSphere()
  }, [pieces, owners, highlighted, capacity])

  const pick = useCallback(
    (event: ThreeEvent<MouseEvent>) => {
      event.stopPropagation()
      if (event.instanceId === undefined || !onPick) return
      onPick(owners[event.instanceId])
    },
    [owners, onPick],
  )

  return { mesh, capacity, pick: onPick ? pick : undefined }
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

function shadeOf(piece: Piece, index: number, highlighted: number) {
  if (index === highlighted) return shade.set(HIGHLIGHT)
  return shade.set(piece.shade ?? SHADES[index % SHADES.length])
}
