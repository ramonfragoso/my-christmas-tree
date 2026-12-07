import { useEffect } from "react"
import { CourseColliders } from "@/courses/CourseColliders"
import { CourseLabels } from "@/courses/CourseLabels"
import { CoursePieces } from "@/courses/CoursePieces"
import { useAxisView } from "./axisView"
import { AxisViewCamera } from "./AxisViewCamera"
import { useCourseDraft } from "./courseDraft"
import { snapping, useEditorMode } from "./editorMode"
import { EditorGizmo } from "./EditorGizmo"
import { pickInScene } from "./piecePicking"
import { SpawnMarker } from "./SpawnMarker"
import { useCourseEditorTuning } from "./useCourseEditorTuning"
import { useFlyCamera } from "./useFlyCamera"
import { useScenePicking } from "./useScenePicking"

export function EditorScene() {
  const tuning = useCourseEditorTuning()
  const draft = useCourseDraft()
  const editing = useEditorMode() === "edit"
  const axisView = useAxisView()
  useFlyCamera(tuning)
  useScenePicking()

  useEffect(() => {
    snapping.move = tuning.moveSnap
    snapping.turn = tuning.turnSnap
    snapping.size = tuning.sizeSnap
  }, [tuning])

  if (!draft) return null
  const { course, selection } = draft

  return (
    <>
      <CourseColliders pieces={course.pieces} />
      <CoursePieces
        pieces={course.pieces}
        highlighted={editing && typeof selection === "number" ? selection : null}
        onPick={editing ? pickInScene : undefined}
      />
      <CourseLabels labels={course.labels} />
      {editing && <SpawnMarker spawn={course.spawn} selected={selection === "spawn"} />}
      <EditorGizmo tuning={tuning} />
      {editing && axisView && <AxisViewCamera view={axisView} />}
    </>
  )
}
