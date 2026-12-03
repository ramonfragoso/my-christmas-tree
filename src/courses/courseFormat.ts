import type { Vector3Tuple } from "three"
import { type Course, type CourseLabel, type Piece, rounded, roundedTriple } from "./course"

const INDENT = "  "

export function formatCourse(course: Course) {
  const spawn = {
    position: roundedTriple(course.spawn.position),
    yaw: rounded(course.spawn.yaw),
  }
  return [
    "{",
    `${INDENT}"name": ${JSON.stringify(course.name)},`,
    `${INDENT}"spawn": ${inline(spawn)},`,
    `${INDENT}"pieces": ${listOf(course.pieces.map(tidyPiece))},`,
    `${INDENT}"labels": ${listOf(course.labels.map(tidyLabel))}`,
    "}",
    "",
  ].join("\n")
}

function tidyPiece({ shape, position, rotation, size, shade }: Piece): Piece {
  const tidy: Piece = {
    shape,
    position: roundedTriple(position),
    rotation: roundedTriple(rotation),
    size: roundedTriple(size),
  }
  return shade === undefined ? tidy : { ...tidy, shade }
}

function tidyLabel({ text, position }: CourseLabel): CourseLabel {
  return { text, position: roundedTriple(position) }
}

function listOf(items: readonly object[]) {
  if (items.length === 0) return "[]"
  const lines = items.map((item) => `${INDENT}${INDENT}${inline(item)}`)
  return `[\n${lines.join(",\n")}\n${INDENT}]`
}

function inline(value: object) {
  const entries = Object.entries(value).map(
    ([key, field]) => `${JSON.stringify(key)}: ${inlineValue(field)}`,
  )
  return `{ ${entries.join(", ")} }`
}

function inlineValue(field: unknown) {
  if (Array.isArray(field)) return `[${(field as Vector3Tuple).join(", ")}]`
  return JSON.stringify(field)
}
