import type { Course, Piece, Prop } from "@/courses/course"
import { newStarId } from "@/courseStars/collectedStars"

export type CourseItem = Piece | Prop

export function isProp(item: CourseItem): item is Prop {
  return "kind" in item
}

export function isPiece(item: CourseItem): item is Piece {
  return !isProp(item)
}

export function copyOfItem(item: CourseItem): CourseItem {
  const copy = { ...item, groups: undefined }
  if (!isProp(copy) || !copy.star) return copy
  return { ...copy, star: { ...copy.star, id: newStarId() } }
}

export function itemsOf({ pieces, props }: Course): CourseItem[] {
  return [...pieces, ...props]
}

export function itemAt(course: Course, index: number): CourseItem {
  const { pieces, props } = course
  return index < pieces.length ? pieces[index] : props[index - pieces.length]
}

export function itemIndexOfProp(course: Course, propIndex: number) {
  return course.pieces.length + propIndex
}

export function withItems(course: Course, items: readonly CourseItem[]): Course {
  const pieces = items.filter(isPiece)
  const props = items.filter(isProp)
  return {
    ...course,
    pieces: sameItems(course.pieces, pieces) ? course.pieces : pieces,
    props: sameItems(course.props, props) ? course.props : props,
  }
}

export function changeItems(
  course: Course,
  change: (item: CourseItem, index: number) => CourseItem,
): Course {
  return withItems(course, itemsOf(course).map(change))
}

function sameItems<T>(before: readonly T[], after: readonly T[]) {
  return before.length === after.length && before.every((item, index) => item === after[index])
}
