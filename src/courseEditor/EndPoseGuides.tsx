import { useMemo } from "react"
import { Vector3 } from "three"
import type { Course } from "@/courses/course"
import { hingeOf } from "@/triggers/hinge"
import { itemsOf } from "./courseItems"
import { GuideLines } from "./GuideLines"
import { SELECTION_COLOR } from "./selectionColor"
import { SelectionOutline } from "./SelectionOutline"
import { type EndPose, moveBetween } from "./triggerEditing"

const START_COLOR = "#8a6a3a"

const HINGE_HALF_LENGTH = 12

export function EndPoseGuides({ endPose, course }: { endPose: EndPose; course: Course }) {
  const startItems = useMemo(() => itemsOf(endPose.start), [endPose.start])
  const hingeEnds = useMemo(() => {
    const hinge = hingeOf(moveBetween(startItems, itemsOf(course), endPose.members))
    if (!hinge) return []
    return [
      new Vector3().copy(hinge.through).addScaledVector(hinge.axis, -HINGE_HALF_LENGTH),
      new Vector3().copy(hinge.through).addScaledVector(hinge.axis, HINGE_HALF_LENGTH),
    ]
  }, [startItems, course, endPose.members])

  return (
    <>
      <SelectionOutline items={startItems} selection={endPose.members} color={START_COLOR} />
      <GuideLines ends={hingeEnds} color={SELECTION_COLOR} />
    </>
  )
}
