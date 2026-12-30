import {
  type Course,
  type CourseLabel,
  type Piece,
  type Prop,
  rounded,
  type Tether,
  type Trigger,
  roundedTriple,
} from "./course"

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
    ...(course.fallLimit === undefined
      ? []
      : [`${INDENT}"fallLimit": ${rounded(course.fallLimit)},`]),
    `${INDENT}"pieces": ${listOf(course.pieces.map(tidyPiece))},`,
    `${INDENT}"props": ${listOf(course.props.map(tidyProp))},`,
    `${INDENT}"labels": ${listOf(course.labels.map(tidyLabel))},`,
    `${INDENT}"triggers": ${listOf(course.triggers.map(tidyTrigger))}`,
    "}",
    "",
  ].join("\n")
}

function tidyPiece(piece: Piece): Piece {
  const { shape, position, rotation, size, shade, surface, surfaceTurned, groups } = piece
  return {
    shape,
    position: roundedTriple(position),
    rotation: roundedTriple(rotation),
    size: roundedTriple(size),
    ...(shade !== undefined && { shade }),
    ...(surface !== undefined && { surface }),
    ...(surfaceTurned && { surfaceTurned }),
    ...(groups?.length && { groups }),
  }
}

function tidyProp(prop: Prop): Prop {
  const { kind, position, rotation, scale, loose, variant, wrap, ballKind, tether, star, groups } =
    prop
  return {
    kind,
    position: roundedTriple(position),
    rotation: roundedTriple(rotation),
    scale: rounded(scale),
    ...(loose && { loose }),
    ...(variant !== undefined && { variant }),
    ...(wrap !== undefined && { wrap }),
    ...(ballKind !== undefined && { ballKind }),
    ...(tether !== undefined && { tether: tidyTether(tether) }),
    ...(star !== undefined && { star: { id: star.id, kind: star.kind } }),
    ...(groups?.length && { groups }),
  }
}

function tidyTether({ to, slack }: Tether): Tether {
  return { to: roundedTriple(to), slack: rounded(slack) }
}

function tidyTrigger({ when, then }: Trigger): Trigger {
  return {
    when: { condition: when.condition, group: when.group },
    then: {
      action: then.action,
      group: then.group,
      move: {
        rotation: roundedTriple(then.move.rotation),
        offset: roundedTriple(then.move.offset),
      },
    },
  }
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
  if (Array.isArray(field)) return `[${field.map((item) => JSON.stringify(item)).join(", ")}]`
  return JSON.stringify(field)
}
