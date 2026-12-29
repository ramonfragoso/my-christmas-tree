import type { Prop, Trigger } from "@/courses/course"
import { CourseProps } from "@/props/CourseProps"
import { useChosenCourse } from "./chosenCourse"
import { CourseColliders } from "./CourseColliders"
import { CourseLabels } from "./CourseLabels"
import { CoursePieces } from "./CoursePieces"

const NO_PROPS: readonly Prop[] = []

const NO_TRIGGERS: readonly Trigger[] = []

export function ChosenCourse() {
  const course = useChosenCourse()

  return (
    <>
      {course && (
        <>
          <CourseColliders pieces={course.pieces} />
          <CoursePieces pieces={course.pieces} />
          <CourseLabels labels={course.labels} />
        </>
      )}
      <CourseProps props={course?.props ?? NO_PROPS} triggers={course?.triggers ?? NO_TRIGGERS} />
    </>
  )
}
