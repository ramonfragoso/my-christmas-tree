import { TransformControls } from "@react-three/drei"
import { MathUtils } from "three"
import { useCourseDraft } from "./courseDraft"
import { useEditorMode, useGizmoMode } from "./editorMode"
import type { CourseEditorTuning } from "./useCourseEditorTuning"
import { gizmoModeFor, useEditorGizmo } from "./useEditorGizmo"

const WORLD = "world"

const LOCAL = "local"

export function EditorGizmo({ tuning }: { tuning: CourseEditorTuning }) {
  const draft = useCourseDraft()
  const editing = useEditorMode() === "edit"
  const chosenMode = useGizmoMode()
  const { target, selection, startDrag, followGizmo, isCylinder } = useEditorGizmo(draft)
  const mode = gizmoModeFor(chosenMode, selection)
  const spawnTurning = selection === "spawn" && mode === "rotate"
  const cylinderSizing = isCylinder && mode === "scale"

  return (
    <>
      <object3D ref={target} />
      {editing && selection !== null && (
        <TransformControls
          object={target}
          mode={mode}
          space={mode === "translate" ? WORLD : LOCAL}
          translationSnap={tuning.snap ? tuning.moveSnap : null}
          rotationSnap={tuning.snap ? MathUtils.degToRad(tuning.turnSnap) : null}
          scaleSnap={tuning.snap ? tuning.sizeSnap : null}
          showX={!spawnTurning}
          showZ={!spawnTurning && !cylinderSizing}
          onMouseDown={startDrag}
          onObjectChange={followGizmo}
        />
      )}
    </>
  )
}
