import { useEffect, useMemo } from "react"
import type { Course } from "@/courses/course"
import { CourseColliders } from "@/courses/CourseColliders"
import { CourseLabels } from "@/courses/CourseLabels"
import type { PickPiece } from "@/courses/usePieceInstances"
import { CoursePieces } from "@/courses/CoursePieces"
import { Entrance } from "@/entrance/Entrance"
import { Interact } from "@/interact/Interact"
import { Plungers } from "@/plungers/Plungers"
import { CourseProps } from "@/props/CourseProps"
import { ThrowPath } from "@/throwing/ThrowPath"
import { useAxisView } from "./axisView"
import { AxisViewCamera } from "./AxisViewCamera"
import { currentDraft, useCourseDraft } from "./courseDraft"
import { itemIndexOfProp, itemsOf } from "./courseItems"
import { snapping, useEditorMode, usePlayRound } from "./editorMode"
import { useAimed } from "./editorAim"
import { EditorGizmo } from "./EditorGizmo"
import { pickInScene } from "./piecePicking"
import { PlungerStandIns } from "./PlungerStandIns"
import { PropPickBoxes, type PickProp } from "./PropPickBoxes"
import { AIM_COLOR } from "./selectionColor"
import { SelectionOutline } from "./SelectionOutline"
import { SnapFlash } from "./SnapFlash"
import { SpawnMarker } from "./SpawnMarker"
import { useCourseEditorTuning } from "./useCourseEditorTuning"
import { useEditorGamepad } from "./useEditorGamepad"
import { useFlyCamera } from "./useFlyCamera"
import { useLookHalves } from "./useLookHalves"
import { useModelTiles } from "./useModelTiles"
import { useScenePicking } from "./useScenePicking"
import { useSurfaceTiles } from "./useSurfaceTiles"
import { EndPoseGuides } from "./EndPoseGuides"
import { TetherGuides } from "./TetherGuides"
import { useEndPose } from "./triggerEditing"
import { useTetherPlacing } from "./useTetherPlacing"

const EDIT_PROPS = "edit"

export function EditorScene() {
  const tuning = useCourseEditorTuning()
  const draft = useCourseDraft()
  const editing = useEditorMode() === "edit"
  const playRound = usePlayRound()
  const axisView = useAxisView()
  const aimed = useAimed()
  const items = useMemo(() => (draft ? itemsOf(draft.course) : []), [draft])
  const aimedItems = useMemo(() => (typeof aimed === "number" ? [aimed] : []), [aimed])
  useEditorGamepad(tuning)
  useFlyCamera(tuning)
  useScenePicking()
  useSurfaceTiles()
  useModelTiles()
  useLookHalves()
  useTetherPlacing()
  const endPose = useEndPose()

  useEffect(() => {
    snapping.move = tuning.moveSnap
    snapping.turn = tuning.turnSnap
    snapping.size = tuning.sizeSnap
    snapping.nearby = tuning.proximitySnap
  }, [tuning])

  if (!draft) return null
  const { course, selection } = draft

  return (
    <>
      <CourseColliders pieces={course.pieces} />
      <CoursePieces pieces={course.pieces} onPick={editing ? pickPiece : undefined} />
      {editing ? (
        <>
          <CourseProps key={EDIT_PROPS} props={course.props} frozen />
          <PlungerStandIns props={course.props} />
          <PropPickBoxes props={course.props} onPick={pickProp} />
          <TetherGuides props={course.props} />
          {endPose && <EndPoseGuides endPose={endPose} course={course} />}
        </>
      ) : (
        <PlayedCourse key={playRound} course={course} />
      )}
      {editing && selection !== "spawn" && selection.length > 0 && (
        <SelectionOutline items={items} selection={selection} />
      )}
      {editing && aimedItems.length > 0 && (
        <SelectionOutline items={items} selection={aimedItems} color={AIM_COLOR} />
      )}
      <CourseLabels labels={course.labels} />
      {editing && (
        <SpawnMarker
          spawn={course.spawn}
          selected={selection === "spawn"}
          aimed={aimed === "spawn"}
        />
      )}
      {editing && <SnapFlash />}
      <EditorGizmo tuning={tuning} />
      {editing && axisView && <AxisViewCamera view={axisView} />}
    </>
  )
}

function PlayedCourse({ course }: { course: Course }) {
  return (
    <>
      <CourseProps props={course.props} triggers={course.triggers} />
      <Plungers props={course.props} />
      <Interact />
      <Entrance />
      <ThrowPath />
    </>
  )
}

const pickPiece: PickPiece = (index, event) => pickInScene(index, event.shiftKey)

const pickProp: PickProp = (index, event) => {
  const draft = currentDraft()
  if (draft) pickInScene(itemIndexOfProp(draft.course, index), event.shiftKey)
}
