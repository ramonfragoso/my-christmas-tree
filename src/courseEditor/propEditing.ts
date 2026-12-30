import type { Vector3Tuple } from "three"
import { type Prop, rounded } from "@/courses/course"
import { newStarId } from "@/courseStars/collectedStars"
import { type BallKind, BALL_KINDS, ballKindAfter } from "@/plungers/ballKinds"
import {
  canBeLoose,
  isResizable,
  type PlankVariant,
  type PropKind,
  type Wrap,
  WRAPS,
} from "@/props/propKinds"
import { FIRST_STAR, type StarKind } from "@/stars/starKinds"
import { changeCourse, currentDraft } from "./courseDraft"
import { changeItems, isProp } from "./courseItems"
import { worldHalfHeight } from "./itemBoxes"
import { addAndSelect, changeSelectedProps, SMALLEST_SCALE, spotAhead } from "./pieceEditing"

const STANDING_ON_ITS_CUP: Vector3Tuple = [-90, 0, 0]

const STAR_FLOATS_ABOVE_FLOOR = 0.4

const UNTURNED: Vector3Tuple = [0, 0, 0]

export type PropLookChoice = { wrap?: Wrap; starKind?: StarKind }

export function addProp(kind: PropKind, { wrap, starKind }: PropLookChoice = {}) {
  const draft = currentDraft()
  if (!draft) return
  const placed: Prop = {
    kind,
    position: [0, 0, 0],
    rotation: kind === "plunger" ? [...STANDING_ON_ITS_CUP] : [...UNTURNED],
    scale: 1,
    ...(kind === "gift-box" && { wrap: wrap ?? WRAPS[0] }),
    ...(kind === "star" && { star: { id: newStarId(), kind: starKind ?? FIRST_STAR } }),
    ...(kind === "target" && { loose: true }),
    ...(kind === "plunger" && { ballKind: nextBallKind(draft.course.props) }),
  }
  const floats = kind === "star" ? STAR_FLOATS_ABOVE_FLOOR : 0
  addAndSelect([{ ...placed, position: [...spotAhead(worldHalfHeight(placed) + floats)] }])
}

export function setPropScale(index: number, value: number) {
  const scale = rounded(Math.max(value, SMALLEST_SCALE))
  changeCourse((course) =>
    changeItems(course, (item, at) =>
      at === index && isProp(item) && isResizable(item.kind) ? { ...item, scale } : item,
    ),
  )
}

export function setSelectedScale(value: number) {
  const scale = rounded(Math.max(value, SMALLEST_SCALE))
  changeSelectedProps((prop) => (isResizable(prop.kind) ? { ...prop, scale } : prop))
}

export function setStatic(staying: boolean) {
  changeSelectedProps((prop) =>
    staying || !canBeLoose(prop.kind) ? withoutLoose(prop) : { ...prop, loose: true },
  )
}

export function setWrap(wrap: Wrap) {
  changeSelectedProps((prop) => (prop.kind === "gift-box" ? { ...prop, wrap } : prop))
}

export function setBallKind(ballKind: BallKind) {
  changeSelectedProps((prop) => (prop.kind === "plunger" ? { ...prop, ballKind } : prop))
}

export function setStarKind(kind: StarKind) {
  changeSelectedProps((prop) => (prop.star ? { ...prop, star: { ...prop.star, kind } } : prop))
}

export function setPlankVariant(variant: PlankVariant) {
  changeSelectedProps((prop) => (prop.kind === "plank" ? { ...prop, variant } : prop))
}

function nextBallKind(props: readonly Prop[]): BallKind {
  const previous = props.findLast((prop) => prop.kind === "plunger")
  return previous ? ballKindAfter(previous.ballKind ?? BALL_KINDS[0]) : BALL_KINDS[0]
}

function withoutLoose({ loose, ...prop }: Prop): Prop {
  return prop
}
