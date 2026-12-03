import type { Vector3Tuple } from "three"

export const PIECE_SHAPES = ["box", "ramp", "cylinder"] as const

export type PieceShape = (typeof PIECE_SHAPES)[number]

export type Piece = {
  shape: PieceShape
  position: Vector3Tuple
  rotation: Vector3Tuple
  size: Vector3Tuple
  shade?: string
}

export type Spawn = { position: Vector3Tuple; yaw: number }

export type CourseLabel = { text: string; position: Vector3Tuple }

export type Course = {
  name: string
  spawn: Spawn
  pieces: Piece[]
  labels: CourseLabel[]
}

export type SavedCourse = { slug: string; course: Course }

const SHADE_PATTERN = /^#[0-9a-f]{6}$/i

const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/

const NOT_SLUG_CHARACTERS = /[^a-z0-9]+/g

const EDGE_DASHES = /^-+|-+$/g

const DECIMALS = 4

const ROUNDING = 10 ** DECIMALS

export function isCourseSlug(slug: string) {
  return SLUG_PATTERN.test(slug)
}

export function slugFor(name: string) {
  return name.toLowerCase().replace(NOT_SLUG_CHARACTERS, "-").replace(EDGE_DASHES, "")
}

export function rounded(value: number) {
  return Math.round(value * ROUNDING) / ROUNDING || 0
}

export function roundedTriple([x, y, z]: Vector3Tuple): Vector3Tuple {
  return [rounded(x), rounded(y), rounded(z)]
}

export function parseCourse(value: unknown): Course {
  const course = objectAt(value, "course")
  return {
    name: stringAt(course.name, "name"),
    spawn: parseSpawn(course.spawn),
    pieces: arrayAt(course.pieces, "pieces").map(parsePiece),
    labels: course.labels === undefined ? [] : arrayAt(course.labels, "labels").map(parseLabel),
  }
}

function parseSpawn(value: unknown): Spawn {
  const spawn = objectAt(value, "spawn")
  return {
    position: tripleAt(spawn.position, "spawn.position"),
    yaw: numberAt(spawn.yaw, "spawn.yaw"),
  }
}

function parsePiece(value: unknown, index: number): Piece {
  const where = `pieces[${index}]`
  const piece = objectAt(value, where)
  const shape = piece.shape
  if (!PIECE_SHAPES.includes(shape as PieceShape)) {
    throw new Error(`${where}.shape must be one of ${PIECE_SHAPES.join(", ")}`)
  }
  const parsed: Piece = {
    shape: shape as PieceShape,
    position: tripleAt(piece.position, `${where}.position`),
    rotation: tripleAt(piece.rotation, `${where}.rotation`),
    size: tripleAt(piece.size, `${where}.size`),
  }
  if (parsed.size.some((side) => side <= 0)) throw new Error(`${where}.size must be positive`)
  if (piece.shade === undefined) return parsed
  const shade = stringAt(piece.shade, `${where}.shade`)
  if (!SHADE_PATTERN.test(shade)) throw new Error(`${where}.shade must look like #6c7177`)
  return { ...parsed, shade }
}

function parseLabel(value: unknown, index: number): CourseLabel {
  const where = `labels[${index}]`
  const label = objectAt(value, where)
  return {
    text: stringAt(label.text, `${where}.text`),
    position: tripleAt(label.position, `${where}.position`),
  }
}

function objectAt(value: unknown, where: string): Record<string, unknown> {
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    return value as Record<string, unknown>
  }
  throw new Error(`${where} must be an object`)
}

function arrayAt(value: unknown, where: string): unknown[] {
  if (Array.isArray(value)) return value
  throw new Error(`${where} must be a list`)
}

function stringAt(value: unknown, where: string) {
  if (typeof value === "string") return value
  throw new Error(`${where} must be text`)
}

function numberAt(value: unknown, where: string) {
  if (typeof value === "number" && Number.isFinite(value)) return value
  throw new Error(`${where} must be a number`)
}

function tripleAt(value: unknown, where: string): Vector3Tuple {
  const list = arrayAt(value, where)
  if (list.length !== 3) throw new Error(`${where} must hold three numbers`)
  return [numberAt(list[0], where), numberAt(list[1], where), numberAt(list[2], where)]
}
