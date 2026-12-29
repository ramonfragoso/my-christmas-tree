import { TransformControls } from "@react-three/drei"
import { useLayoutEffect, useRef } from "react"
import { MathUtils } from "three"
import type { TransformControls as Controls } from "three-stdlib"
import { useCourseDraft } from "./courseDraft"
import { useEditorMode, useGizmoMode, useGridSnap, usePivot, useProximitySnap } from "./editorMode"
import { useLift } from "./lift"
import type { CourseEditorTuning } from "./useCourseEditorTuning"
import { gizmoAxes, gizmoModeFor, showHandles, useEditorGizmo } from "./useEditorGizmo"

const WORLD = "world"

const LOCAL = "local"

export function EditorGizmo({ tuning }: { tuning: CourseEditorTuning }) {
  const draft = useCourseDraft()
  const editing = useEditorMode() === "edit"
  const chosenMode = useGizmoMode()
  const pivot = usePivot()
  const nearby = useProximitySnap()
  const grid = useGridSnap()
  const controls = useRef<Controls>(null)
  const lifting = useLift() !== null
  const mode = gizmoModeFor(chosenMode, draft)
  const { target, startDrag, finishDrag, followGizmo } = useEditorGizmo(draft, pivot, mode)
  const selection = draft?.selection ?? []
  const spawnTurning = selection === "spawn" && mode === "rotate"
  const shown = editing && !lifting && selection.length > 0
  const { x, y, z } = gizmoAxes(draft, mode, pivot)

  useLayoutEffect(() => {
    if (shown && controls.current) showHandles(controls.current, { x, y, z })
  }, [shown, x, y, z])

  return (
    <>
      <object3D ref={target} />
      {shown && (
        <TransformControls
          ref={controls}
          object={target}
          mode={mode}
          space={mode === "translate" ? WORLD : LOCAL}
          translationSnap={null}
          rotationSnap={grid ? MathUtils.degToRad(tuning.turnSnap) : null}
          scaleSnap={grid ? tuning.sizeSnap : null}
          showX={!spawnTurning}
          showZ={!spawnTurning}
          onMouseDown={startDrag}
          onMouseUp={finishDrag}
          onObjectChange={() => followGizmo(controls.current, mode, { grid, nearby })}
        />
      )}
    </>
  )
}
