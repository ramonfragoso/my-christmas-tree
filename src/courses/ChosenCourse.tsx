import type { Prop, Trigger } from "@/courses/course"
import { CourseProps } from "@/props/CourseProps"
import { useChosenCourse, useCourseRound } from "./chosenCourse"
import { CourseColliders } from "./CourseColliders"
import { CourseLabels } from "./CourseLabels"
import { CoursePieces } from "./CoursePieces"

const NO_PROPS: readonly Prop[] = []

const NO_TRIGGERS: readonly Trigger[] = []

export function ChosenCourse() {
  const course = useChosenCourse()
  const round = useCourseRound()

  return (
    <>
      {course && (
        <>
          <CourseColliders pieces={course.pieces} />
          <CoursePieces pieces={course.pieces} />
          <CourseLabels labels={course.labels} />
        </>
      )}
      <CourseProps
        key={round}
        props={course?.props ?? NO_PROPS}
        triggers={course?.triggers ?? NO_TRIGGERS}
      />
    </>
  )
}
