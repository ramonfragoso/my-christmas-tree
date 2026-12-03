import { useCallback, useLayoutEffect, useRef } from "react"
import { MathUtils, type Object3D, Vector3, type Vector3Tuple } from "three"
import { type Course, rounded, roundedTriple } from "@/courses/course"
import { beginDrag, type CourseDraft, dragCourse } from "./courseDraft"
import type { GizmoMode } from "./editorMode"
import { gizmoGrip } from "./piecePicking"

const SMALLEST_SIDE = 0.05

const facing = new Vector3()

export function useEditorGizmo(draft: CourseDraft | null) {
  const target = useRef<Object3D>(null!)
  const selection = draft?.selection ?? null
  const course = draft?.course
  const spawn = course?.spawn
  const piece = typeof selection === "number" ? course?.pieces[selection] : undefined

  useLayoutEffect(() => {
    const object = target.current
    if (piece) {
      object.position.fromArray(piece.position)
      object.rotation.set(...radians(piece.rotation))
      object.scale.fromArray(piece.size)
    } else if (selection === "spawn" && spawn) {
      object.position.fromArray(spawn.position)
      object.rotation.set(0, MathUtils.degToRad(spawn.yaw), 0)
      object.scale.set(1, 1, 1)
    }
    object.updateMatrixWorld()
  }, [piece, spawn, selection])

  const startDrag = useCallback(() => {
    gizmoGrip.busy = true
    beginDrag()
  }, [])

  const followGizmo = useCallback(() => {
    const object = target.current
    if (typeof selection === "number") {
      dragCourse((dragged) => withPieceFrom(dragged, selection, object))
    } else if (selection === "spawn") {
      dragCourse((dragged) => withSpawnFrom(dragged, object))
    }
  }, [selection])

  return {
    target,
    selection,
    startDrag,
    followGizmo,
    isCylinder: piece?.shape === "cylinder",
  }
}

export function gizmoModeFor(mode: GizmoMode, selection: CourseDraft["selection"]): GizmoMode {
  if (selection === "spawn" && mode === "scale") return "translate"
  return mode
}

function withPieceFrom(course: Course, index: number, object: Object3D): Course {
  const { x, y, z } = object.rotation
  const size: Vector3Tuple = [
    Math.max(Math.abs(object.scale.x), SMALLEST_SIDE),
    Math.max(Math.abs(object.scale.y), SMALLEST_SIDE),
    Math.max(Math.abs(object.scale.z), SMALLEST_SIDE),
  ]
  return {
    ...course,
    pieces: course.pieces.map((piece, at) =>
      at === index
        ? {
            ...piece,
            position: roundedTriple(object.position.toArray()),
            rotation: roundedTriple(degrees([x, y, z])),
            size: roundedTriple(piece.shape === "cylinder" ? [size[0], size[1], size[0]] : size),
          }
        : piece,
    ),
  }
}

function withSpawnFrom(course: Course, object: Object3D): Course {
  facing.set(0, 0, -1).applyQuaternion(object.quaternion)
  const yaw = MathUtils.radToDeg(Math.atan2(-facing.x, -facing.z))
  return {
    ...course,
    spawn: { position: roundedTriple(object.position.toArray()), yaw: rounded(yaw) },
  }
}

function radians([x, y, z]: Vector3Tuple): Vector3Tuple {
  return [MathUtils.degToRad(x), MathUtils.degToRad(y), MathUtils.degToRad(z)]
}

function degrees([x, y, z]: Vector3Tuple): Vector3Tuple {
  return [MathUtils.radToDeg(x), MathUtils.radToDeg(y), MathUtils.radToDeg(z)]
}
