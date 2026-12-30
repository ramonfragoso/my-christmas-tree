import type { Vector3Tuple } from "three"
import { type BallKind, BALL_KINDS, isBallKind } from "@/plungers/ballKinds"
import {
  canBeLoose,
  isPlankVariant,
  isPropKind,
  isResizable,
  isWrap,
  PLANK_VARIANTS,
  PROP_KINDS,
  type PlankVariant,
  type PropKind,
  type Wrap,
  WRAPS,
} from "@/props/propKinds"
import { isStarKind, STAR_KINDS, type StarKind } from "@/stars/starKinds"
import { isSurfaceId, type SurfaceId, SURFACES } from "@/surfaces/surfaceNames"

export const PIECE_SHAPES = ["box", "ramp", "cylinder"] as const

export type PieceShape = (typeof PIECE_SHAPES)[number]

export type Piece = {
  shape: PieceShape
  position: Vector3Tuple
  rotation: Vector3Tuple
  size: Vector3Tuple
  shade?: string
  surface?: SurfaceId
  surfaceTurned?: boolean
  groups?: readonly string[]
}

export type Prop = {
  kind: PropKind
  position: Vector3Tuple
  rotation: Vector3Tuple
  scale: number
  loose?: true
  variant?: PlankVariant
  wrap?: Wrap
  ballKind?: BallKind
  tether?: Tether
  star?: CourseStar
  groups?: readonly string[]
}

export type CourseStar = { id: string; kind: StarKind }

export type Tether = { to: Vector3Tuple; slack: number }

export const CONDITIONS = ["targets-hit"] as const

export type ConditionKind = (typeof CONDITIONS)[number]

export const ACTIONS = ["topple"] as const

export type ActionKind = (typeof ACTIONS)[number]

export type Condition = { condition: ConditionKind; group: string }

export type GroupMove = { rotation: Vector3Tuple; offset: Vector3Tuple }

export type Action = { action: ActionKind; group: string; move: GroupMove }

export type Trigger = { when: Condition; then: Action }

export const DEFAULT_SLACK = 0.1

export type Spawn = { position: Vector3Tuple; yaw: number }

export type CourseLabel = { text: string; position: Vector3Tuple }

export type Course = {
  name: string
  spawn: Spawn
  fallLimit?: number
  pieces: Piece[]
  props: Prop[]
  labels: CourseLabel[]
  triggers: Trigger[]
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
  const props = course.props === undefined ? [] : arrayAt(course.props, "props").map(parseProp)
  requireOwnStarIds(props)
  return {
    name: stringAt(course.name, "name"),
    spawn: parseSpawn(course.spawn),
    ...parseFallLimit(course.fallLimit),
    pieces: arrayAt(course.pieces, "pieces").map(parsePiece),
    props,
    labels: course.labels === undefined ? [] : arrayAt(course.labels, "labels").map(parseLabel),
    triggers:
      course.triggers === undefined ? [] : arrayAt(course.triggers, "triggers").map(parseTrigger),
  }
}

function parseSpawn(value: unknown): Spawn {
  const spawn = objectAt(value, "spawn")
  return {
    position: tripleAt(spawn.position, "spawn.position"),
    yaw: numberAt(spawn.yaw, "spawn.yaw"),
  }
}

function parseFallLimit(value: unknown): Pick<Course, "fallLimit"> {
  if (value === undefined) return {}
  const fallLimit = numberAt(value, "fallLimit")
  if (fallLimit <= 0) throw new Error("fallLimit must be positive")
  return { fallLimit }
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
  return {
    ...parsed,
    ...parseShade(piece.shade, `${where}.shade`),
    ...parseSurface(piece.surface, `${where}.surface`),
    ...(piece.surfaceTurned === true && { surfaceTurned: true }),
    ...parseGroups(piece.groups, `${where}.groups`),
  }
}

function parseProp(value: unknown, index: number): Prop {
  const where = `props[${index}]`
  const prop = objectAt(value, where)
  if (!isPropKind(prop.kind)) {
    throw new Error(`${where}.kind must be one of ${PROP_KINDS.join(", ")}`)
  }
  const scale = numberAt(prop.scale ?? 1, `${where}.scale`)
  if (scale <= 0) throw new Error(`${where}.scale must be positive`)
  return {
    kind: prop.kind,
    position: tripleAt(prop.position, `${where}.position`),
    rotation: tripleAt(prop.rotation, `${where}.rotation`),
    scale: isResizable(prop.kind) ? scale : 1,
    ...(prop.loose === true && canBeLoose(prop.kind) && { loose: true }),
    ...parseLook(prop.kind, prop, where),
    ...parseTether(prop.kind, prop.tether, `${where}.tether`),
    ...parseStar(prop.kind, prop.star, `${where}.star`),
    ...parseGroups(prop.groups, `${where}.groups`),
  }
}

function parseTether(kind: PropKind, value: unknown, where: string): Pick<Prop, "tether"> {
  if (value === undefined) return {}
  if (kind !== "target") throw new Error(`${where} is only for a Target`)
  const tether = objectAt(value, where)
  const slack = numberAt(tether.slack ?? DEFAULT_SLACK, `${where}.slack`)
  if (slack < 0) throw new Error(`${where}.slack must not be negative`)
  return { tether: { to: tripleAt(tether.to, `${where}.to`), slack } }
}

function parseStar(kind: PropKind, value: unknown, where: string): Pick<Prop, "star"> {
  if (kind !== "star") return {}
  const star = objectAt(value, where)
  if (!isStarKind(star.kind)) {
    throw new Error(`${where}.kind must be one of ${STAR_KINDS.join(", ")}`)
  }
  return { star: { id: stringAt(star.id, `${where}.id`), kind: star.kind } }
}

function requireOwnStarIds(props: readonly Prop[]) {
  const ids = props.flatMap(({ star }) => (star ? [star.id] : []))
  const shared = ids.find((id, index) => ids.indexOf(id) !== index)
  if (shared !== undefined) throw new Error(`Two Stars share the id ${shared}`)
}

function parseTrigger(value: unknown, index: number): Trigger {
  const where = `triggers[${index}]`
  const trigger = objectAt(value, where)
  const when = objectAt(trigger.when, `${where}.when`)
  const then = objectAt(trigger.then, `${where}.then`)
  if (!CONDITIONS.includes(when.condition as ConditionKind)) {
    throw new Error(`${where}.when.condition must be one of ${CONDITIONS.join(", ")}`)
  }
  if (!ACTIONS.includes(then.action as ActionKind)) {
    throw new Error(`${where}.then.action must be one of ${ACTIONS.join(", ")}`)
  }
  const move = objectAt(then.move, `${where}.then.move`)
  return {
    when: {
      condition: when.condition as ConditionKind,
      group: stringAt(when.group, `${where}.when.group`),
    },
    then: {
      action: then.action as ActionKind,
      group: stringAt(then.group, `${where}.then.group`),
      move: {
        rotation: tripleAt(move.rotation, `${where}.then.move.rotation`),
        offset: tripleAt(move.offset, `${where}.then.move.offset`),
      },
    },
  }
}

function parseLook(
  kind: PropKind,
  prop: Record<string, unknown>,
  where: string,
): Pick<Prop, "variant" | "wrap" | "ballKind"> {
  if (kind === "plank" && prop.variant !== undefined) {
    if (!isPlankVariant(prop.variant)) {
      throw new Error(`${where}.variant must be one of ${PLANK_VARIANTS.join(", ")}`)
    }
    return { variant: prop.variant }
  }
  if (kind === "gift-box" && prop.wrap !== undefined) {
    if (!isWrap(prop.wrap)) throw new Error(`${where}.wrap must be one of ${WRAPS.join(", ")}`)
    return { wrap: prop.wrap }
  }
  if (kind === "plunger" && prop.ballKind !== undefined) {
    if (!isBallKind(prop.ballKind)) {
      throw new Error(`${where}.ballKind must be one of ${BALL_KINDS.join(", ")}`)
    }
    return { ballKind: prop.ballKind }
  }
  return {}
}

function parseShade(value: unknown, where: string): Pick<Piece, "shade"> {
  if (value === undefined) return {}
  const shade = stringAt(value, where)
  if (!SHADE_PATTERN.test(shade)) throw new Error(`${where} must look like #6c7177`)
  return { shade }
}

function parseSurface(value: unknown, where: string): Pick<Piece, "surface"> {
  if (value === undefined) return {}
  if (isSurfaceId(value)) return { surface: value }
  throw new Error(`${where} must be one of ${SURFACES.map(({ id }) => id).join(", ")}`)
}

function parseGroups(value: unknown, where: string): Pick<Piece | Prop, "groups"> {
  if (value === undefined) return {}
  const groups = arrayAt(value, where).map((name) => stringAt(name, where))
  return groups.length === 0 ? {} : { groups: [...new Set(groups)] }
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
