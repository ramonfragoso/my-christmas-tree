import { useChosenCourse } from "./chosenCourse"
import { CourseColliders } from "./CourseColliders"
import { CourseLabels } from "./CourseLabels"
import { CoursePieces } from "./CoursePieces"

export function ChosenCourse() {
  const course = useChosenCourse()
  if (!course) return null

  return (
    <>
      <CourseColliders pieces={course.pieces} />
      <CoursePieces pieces={course.pieces} />
      <CourseLabels labels={course.labels} />
    </>
  )
}
