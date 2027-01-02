import { readActiveCourse } from "@/courses/activeCourse"
import type { Course } from "@/courses/course"
import { courseVersion } from "@/courses/courseVersion"

export type TrialCourse = { course: Course; version: string; stars: readonly string[] }

let known: Promise<TrialCourse | null> | null = null

export function trialCourse() {
  known ??= readTrialCourse()
  return known
}

async function readTrialCourse(): Promise<TrialCourse | null> {
  const course = await readActiveCourse()
  if (!course) return null
  const stars = course.props.flatMap(({ star }) => (star ? [star.id] : []))
  return stars.length === 0 ? null : { course, version: courseVersion(course), stars }
}
