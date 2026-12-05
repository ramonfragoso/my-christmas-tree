import {
  abs,
  atan,
  clamp,
  color,
  dot,
  float,
  fract,
  fwidth,
  length,
  max,
  min,
  mix,
  PI,
  select,
  sin,
  smoothstep,
  sqrt,
  uv,
  vec2,
  vec3,
} from "three/tsl"
import type { Node } from "three/webgpu"
import { MOUTH_SHAPES, mouthIndex } from "./faceExpressions"
import type { FacePart } from "./faceParts"
import { FACE_INK, type FaceUniforms } from "./faceUniforms"

type FloatNode = Node<"float">

type Vec2Node = Node<"vec2">

type Scalar = FloatNode | number

type ColorNode = Node<"color">

export type PartShading = { color: Node<"vec3">; alpha: FloatNode }

const INK = color(FACE_INK)

const WHITE = color("#ffffff")

const PATCH_CENTER = 0.5

const BETWEEN_SHAPES = 0.5

const EYE = {
  halfWidth: 1,
  halfHeight: 1.36,
  lidClosedY: -1.02,
  lidOpenY: 0.9,
  archOpenDrop: 0.6,
  archFlipUntil: 0.3,
  tiltDepth: 0.35,
  irisWidth: 0.64,
  irisHeight: 0.8,
  irisReach: [0.3, 0.22],
  highlightOffset: [-0.2, 0.4],
  highlightSize: [0.2, 0.36],
  lidThickness: 0.17,
  outerCornerGrowth: 0.6,
  lidFadeAtSides: 0.55,
  lidRaise: 0.2,
  lidHalfBand: 0.6,
  lidClip: [1.04, 1.07],
  lowerRing: [0.97, 0.99],
  lowerStroke: 0.038,
  lowerCutY: 0.78,
} as const

const SPIRAL = {
  squashY: 1.15,
  slowWobbleTurns: 3,
  slowWobbleSpeed: 2,
  slowWobbleSize: 0.035,
  fastWobbleTurns: 7,
  fastWobbleSize: 0.02,
  spacing: 0.06,
  spin: 0.35,
  stroke: 0.055,
  strokeWaves: 4,
  strokeWave: 0.25,
  reach: 1.12,
} as const

const BROW = {
  halfLength: 1.15,
  outerShift: 0.1,
  archLift: 0.5,
  endTaper: 0.75,
} as const

const MOUTH = {
  stroke: 0.1,
  smileCenterY: 0.2,
  frownCenterY: -0.25,
  arcRadius: 0.5,
  oSize: [0.28, 0.36],
  catArcX: 0.3,
  catArcY: 0.1,
  catArcRadius: 0.3,
  flatHalfWidth: 0.4,
} as const

const BLUSH = {
  squashY: 0.62,
  softFrom: 0.25,
  opacity: 0.8,
  lineXs: [-0.5, 0, 0.5],
  lineHalfWidth: 0.12,
  lineHalfHeight: 0.2,
  lineRadius: 0.055,
  lineColor: "#d9456f",
} as const

const SWEAT = {
  lift: 0.3,
  bottomRadius: 0.42,
  tipRadius: 0.02,
  length: 0.95,
  outline: 0.06,
  highlightOffset: [-0.16, 0.02],
  highlightSize: [0.08, 0.16],
  fillColor: "#bfe6f7",
  outlineColor: "#2f6f9f",
} as const

const ANGER = {
  arcCenter: 0.78,
  arcRadius: 0.56,
  stroke: 0.1,
  axisGap: 0.13,
  reach: 0.8,
  color: "#e0342b",
} as const

export function shadeFacePart(part: FacePart, uniforms: FaceUniforms): PartShading {
  const point = patchUnits(part.width, part.height)
  if (part.shape === "eye") return eyeShading(point, part.side, uniforms)
  if (part.shape === "brow") return browShading(point, part.side, uniforms)
  if (part.shape === "mouth") return mouthShading(point, uniforms)
  if (part.shape === "blush") return blushShading(point, uniforms)
  if (part.shape === "sweat") return sweatShading(point, uniforms)
  return angerShading(point, uniforms)
}

function rgb(colorNode: ColorNode) {
  return vec3(colorNode as unknown as Node<"vec3">)
}

function patchUnits(width: number, height: number): Vec2Node {
  return uv().sub(PATCH_CENTER).mul(vec2(width, height))
}

function inside(distance: FloatNode): FloatNode {
  return float(1).sub(smoothstep(fwidth(distance).negate(), fwidth(distance), distance))
}

function ellipse(point: Vec2Node, halfWidth: Scalar, halfHeight: Scalar): FloatNode {
  return length(point.div(vec2(halfWidth, halfHeight)))
    .sub(1)
    .mul(min(halfWidth, halfHeight))
}

function capsule(point: Vec2Node, from: Vec2Node, to: Vec2Node, radius: Scalar): FloatNode {
  const fromPoint = point.sub(from)
  const along = to.sub(from)
  const share = clamp(dot(fromPoint, along).div(dot(along, along)), 0, 1)
  return length(fromPoint.sub(along.mul(share))).sub(radius)
}

function eyeShading(q: Vec2Node, side: number, uniforms: FaceUniforms): PartShading {
  const W = float(EYE.halfWidth)
  const H = float(EYE.halfHeight)
  const xs = q.x.mul(side)
  const xn = clamp(q.x, -1, 1)
  const arch = sqrt(float(1).sub(xn.mul(xn)))
  const open = uniforms.blink.mul(uniforms.lidOpen)
  const yc = mix(H.mul(EYE.lidClosedY), H.mul(EYE.lidOpenY), open)
  const drop = mix(
    H.mul(EYE.lidClosedY),
    H.mul(EYE.archOpenDrop),
    smoothstep(0, EYE.archFlipUntil, open),
  )
  const lidY = yc
    .sub(float(1).sub(arch).mul(drop))
    .sub(xs.negate().mul(uniforms.lidTilt).mul(H).mul(EYE.tiltDepth).mul(min(open, 1)))
  const below = inside(q.y.sub(lidY))
  const sclera = inside(ellipse(q, W, H)).mul(below)
  const irisCenter = uniforms.look.mul(vec2(...EYE.irisReach))
  const iris = inside(ellipse(q.sub(irisCenter), W.mul(EYE.irisWidth), H.mul(EYE.irisHeight))).mul(
    sclera,
  )
  const highlight = inside(
    ellipse(
      q.sub(irisCenter.add(vec2(...EYE.highlightOffset))),
      float(EYE.highlightSize[0]),
      float(EYE.highlightSize[1]),
    ),
  ).mul(sclera)
  const thickness = H.mul(EYE.lidThickness)
    .mul(float(1).add(xs.mul(EYE.outerCornerGrowth)))
    .mul(smoothstep(0, EYE.lidFadeAtSides, arch))
  const lid = inside(
    abs(q.y.sub(lidY).sub(thickness.mul(EYE.lidRaise))).sub(thickness.mul(EYE.lidHalfBand)),
  ).mul(inside(ellipse(q, W.mul(EYE.lidClip[0]), H.mul(EYE.lidClip[1]))))
  const lower = inside(
    abs(ellipse(q, W.mul(EYE.lowerRing[0]), H.mul(EYE.lowerRing[1]))).sub(EYE.lowerStroke),
  ).mul(inside(q.y.add(H.mul(EYE.lowerCutY))))

  let eyeColor = mix(rgb(INK), rgb(WHITE), sclera)
  eyeColor = mix(eyeColor, rgb(uniforms.iris), iris)
  eyeColor = mix(eyeColor, rgb(WHITE), highlight)
  eyeColor = mix(eyeColor, rgb(INK), max(lid, lower))
  const eyeAlpha = max(max(sclera, lid), lower)
  const spiral = spiralCoverage(q, side, uniforms)

  return {
    color: mix(eyeColor, rgb(INK), uniforms.spiral),
    alpha: mix(eyeAlpha, spiral, uniforms.spiral),
  }
}

function spiralCoverage(q: Vec2Node, side: number, uniforms: FaceUniforms): FloatNode {
  const time = uniforms.time
  const r = length(q.div(vec2(1, SPIRAL.squashY)))
  const th = atan(q.y, q.x).mul(side)
  const wobble = sin(th.mul(SPIRAL.slowWobbleTurns).add(time.mul(SPIRAL.slowWobbleSpeed)))
    .mul(SPIRAL.slowWobbleSize)
    .add(sin(th.mul(SPIRAL.fastWobbleTurns).sub(time)).mul(SPIRAL.fastWobbleSize))
  const spacing = float(SPIRAL.spacing)
  const s = fract(
    r
      .add(wobble)
      .div(PI.mul(2).mul(spacing))
      .sub(th.div(PI.mul(2)))
      .add(time.mul(SPIRAL.spin)),
  )
  const ds = min(s, float(1).sub(s))
    .mul(PI.mul(2).mul(spacing))
    .sub(float(SPIRAL.stroke).mul(sin(th.mul(SPIRAL.strokeWaves)).mul(SPIRAL.strokeWave).add(1)))
  return inside(max(ds, r.sub(SPIRAL.reach)))
}

function browShading(q: Vec2Node, side: number, uniforms: FaceUniforms): PartShading {
  const L = float(BROW.halfLength)
  const curve = uniforms.browCurve
  const bx = q.x.mul(side).sub(BROW.outerShift)
  const by = q.y.sub(bx.mul(uniforms.browTilt))
  const bxn = bx.div(L)
  const cy = bxn.mul(bxn).mul(curve).mul(L).negate().add(curve.mul(BROW.archLift))
  const slope = bxn.mul(curve).mul(2)
  const thick = uniforms.browWeight.mul(float(1).sub(bxn.mul(bxn).mul(BROW.endTaper)))
  const distance = max(
    abs(by.sub(cy))
      .div(sqrt(slope.mul(slope).add(1)))
      .sub(thick),
    abs(bx).sub(L),
  )
  return { color: rgb(INK), alpha: inside(distance) }
}

function mouthShading(q: Vec2Node, uniforms: FaceUniforms): PartShading {
  const stroke = float(MOUTH.stroke)
  const smile = max(
    abs(length(q.sub(vec2(0, MOUTH.smileCenterY))).sub(MOUTH.arcRadius)).sub(stroke),
    q.y.sub(MOUTH.smileCenterY),
  )
  const frown = max(
    abs(length(q.sub(vec2(0, MOUTH.frownCenterY))).sub(MOUTH.arcRadius)).sub(stroke),
    q.y.sub(MOUTH.frownCenterY).negate(),
  )
  const roundO = ellipse(q, float(MOUTH.oSize[0]), float(MOUTH.oSize[1]))
  const catArc = vec2(abs(q.x).sub(MOUTH.catArcX), q.y.sub(MOUTH.catArcY))
  const cat = max(abs(length(catArc).sub(MOUTH.catArcRadius)).sub(stroke), catArc.y)
  const flat = capsule(q, vec2(-MOUTH.flatHalfWidth, 0), vec2(MOUTH.flatHalfWidth, 0), stroke)
  const shown = uniforms.mouth
  const isBefore = (shape: (typeof MOUTH_SHAPES)[number]) =>
    shown.lessThan(mouthIndex(shape) + BETWEEN_SHAPES)
  const distance = select(
    isBefore("Smile"),
    smile,
    select(
      isBefore("Frown"),
      frown,
      select(isBefore("O"), roundO, select(isBefore(":3"), cat, flat)),
    ),
  )
  return { color: rgb(INK), alpha: inside(distance) }
}

function blushShading(q: Vec2Node, uniforms: FaceUniforms): PartShading {
  const soft = float(1)
    .sub(smoothstep(BLUSH.softFrom, 1, length(q.div(vec2(1, BLUSH.squashY)))))
    .mul(BLUSH.opacity)
    .mul(uniforms.blushOn)
  let lines: FloatNode = float(0)
  for (const x of BLUSH.lineXs) {
    const from = vec2(x - BLUSH.lineHalfWidth, -BLUSH.lineHalfHeight)
    const to = vec2(x + BLUSH.lineHalfWidth, BLUSH.lineHalfHeight)
    lines = max(lines, inside(capsule(q, from, to, float(BLUSH.lineRadius))))
  }
  lines = lines.mul(uniforms.shy)
  return {
    color: mix(rgb(uniforms.blushColor), rgb(color(BLUSH.lineColor)), lines),
    alpha: max(soft, lines),
  }
}

function sweatShading(point: Vec2Node, uniforms: FaceUniforms): PartShading {
  const q = point.add(vec2(0, SWEAT.lift))
  const r1 = SWEAT.bottomRadius
  const r2 = SWEAT.tipRadius
  const h = SWEAT.length
  const b = (r1 - r2) / h
  const ac = Math.sqrt(1 - b * b)
  const p = vec2(abs(q.x), q.y)
  const k = dot(p, vec2(-b, ac))
  const distance = select(
    k.lessThan(0),
    length(p).sub(r1),
    select(k.greaterThan(ac * h), length(p.sub(vec2(0, h))).sub(r2), dot(p, vec2(ac, b)).sub(r1)),
  )
  const body = inside(distance)
  const outline = inside(abs(distance).sub(SWEAT.outline))
  const highlight = inside(
    ellipse(
      q.sub(vec2(...SWEAT.highlightOffset)),
      float(SWEAT.highlightSize[0]),
      float(SWEAT.highlightSize[1]),
    ),
  )
  let dropColor = mix(rgb(color(SWEAT.fillColor)), rgb(WHITE), highlight)
  dropColor = mix(dropColor, rgb(color(SWEAT.outlineColor)), outline)
  return { color: dropColor, alpha: max(body, outline).mul(uniforms.sweat) }
}

function angerShading(q: Vec2Node, uniforms: FaceUniforms): PartShading {
  const p = abs(q)
  const arcs = abs(length(p.sub(vec2(ANGER.arcCenter, ANGER.arcCenter))).sub(ANGER.arcRadius)).sub(
    ANGER.stroke,
  )
  const distance = max(
    max(arcs, float(ANGER.axisGap).sub(min(p.x, p.y))),
    length(p).sub(ANGER.reach),
  )
  return { color: rgb(color(ANGER.color)), alpha: inside(distance).mul(uniforms.anger) }
}
