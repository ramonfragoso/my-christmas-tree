import type { RefObject } from "react"
import type { Object3D } from "three"
import type { Prop } from "@/courses/course"
import { useCourseStars } from "./useCourseStars"

type CourseStarsProps = {
  props: readonly Prop[]
  shown: RefObject<(Object3D | null)[]>
  active: boolean
}

export function CourseStars(stars: CourseStarsProps) {
  useCourseStars(stars)
  return null
}
