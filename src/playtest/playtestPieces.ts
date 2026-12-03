import { Euler, MathUtils, Vector3, type Vector3Tuple } from "three"

export type PlaytestBox = {
  center: Vector3Tuple
  size: Vector3Tuple
  tilt: number
}

export type PlaytestLabel = { text: string; at: Vector3Tuple }

const COURSE_LEFT = 14

const BURIED = 0.5

const LABEL_AHEAD = 1.6

const BLOCK_ROW = 10

const BLOCK_SIDE = 2

const BLOCK_SPACING = 3.5

const BLOCK_HEIGHTS = [0.25, 0.5, 0.75, 1, 1.5, 2, 2.5, 3, 3.5]

const RAMP_ROW_TOP = -2

const RAMP_RISE = 2

const RAMP_WIDTH = 2

const RAMP_SPACING = 3

const RAMP_THICKNESS = 0.3

const RAMP_ANGLES = [15, 20, 25, 30, 35, 40, 45, 50, 55, 60]

const RAMP_LANDING_DEPTH = 3

const GAP_ROW = -12

const GAP_PLATFORM_SIDE = 3

const GAP_PLATFORM_HEIGHT = 1.5

const GAPS = [2, 3, 4, 5]

const TOWER_ROW = -22

const TOWER_STEP_SIDE = 2

const TOWER_STEPS = 6

const TOWER_TOP_SIDE = 3

const CEILING_LEFT = 33

const CEILING_HEIGHT = 2.2

const CEILING_SIDE = 4

const CEILING_THICKNESS = 0.3

const PILLAR_SIDE = 0.3

export function playtestPieces() {
  const boxes: PlaytestBox[] = []
  const labels: PlaytestLabel[] = []
  addBlocks(boxes, labels)
  addRamps(boxes, labels)
  addGapRun(boxes, labels)
  addTower(boxes, labels)
  addLowCeiling(boxes, labels)
  return { boxes, labels }
}

function standingBox(x: number, z: number, width: number, height: number, depth: number) {
  return {
    center: [x, (height - BURIED) / 2, z] as Vector3Tuple,
    size: [width, height + BURIED, depth] as Vector3Tuple,
    tilt: 0,
  }
}

function addBlocks(boxes: PlaytestBox[], labels: PlaytestLabel[]) {
  BLOCK_HEIGHTS.forEach((height, index) => {
    const x = COURSE_LEFT + index * BLOCK_SPACING
    boxes.push(standingBox(x, BLOCK_ROW, BLOCK_SIDE, height, BLOCK_SIDE))
    labels.push({ text: `${height} m`, at: [x, 0, BLOCK_ROW + BLOCK_SIDE / 2 + LABEL_AHEAD] })
  })
}

function addRamps(boxes: PlaytestBox[], labels: PlaytestLabel[]) {
  const first = COURSE_LEFT
  const last = COURSE_LEFT + (RAMP_ANGLES.length - 1) * RAMP_SPACING
  const landingWidth = last - first + RAMP_SPACING
  boxes.push(
    standingBox(
      (first + last) / 2,
      RAMP_ROW_TOP - RAMP_LANDING_DEPTH / 2,
      landingWidth,
      RAMP_RISE,
      RAMP_LANDING_DEPTH,
    ),
  )
  RAMP_ANGLES.forEach((degrees, index) => {
    const x = first + index * RAMP_SPACING
    const angle = MathUtils.degToRad(degrees)
    const run = RAMP_RISE / Math.tan(angle)
    const length = RAMP_RISE / Math.sin(angle)
    const topNormal = new Vector3(0, 1, 0).applyEuler(new Euler(angle, 0, 0))
    const center = new Vector3(x, RAMP_RISE / 2, RAMP_ROW_TOP + run / 2).addScaledVector(
      topNormal,
      -RAMP_THICKNESS / 2,
    )
    boxes.push({
      center: center.toArray(),
      size: [RAMP_WIDTH, RAMP_THICKNESS, length],
      tilt: angle,
    })
    labels.push({ text: `${degrees}°`, at: [x, 0, RAMP_ROW_TOP + run + LABEL_AHEAD] })
  })
}

function addGapRun(boxes: PlaytestBox[], labels: PlaytestLabel[]) {
  let x = COURSE_LEFT
  const side = GAP_PLATFORM_SIDE
  boxes.push(standingBox(x, GAP_ROW, side, GAP_PLATFORM_HEIGHT, side))
  GAPS.forEach((gap) => {
    labels.push({ text: `${gap} m gap`, at: [x + side / 2 + gap / 2, 0, GAP_ROW] })
    x += side + gap
    boxes.push(standingBox(x, GAP_ROW, side, GAP_PLATFORM_HEIGHT, side))
  })
}

function addTower(boxes: PlaytestBox[], labels: PlaytestLabel[]) {
  for (let step = 1; step <= TOWER_STEPS; step++) {
    const x = COURSE_LEFT + (step - 1) * TOWER_STEP_SIDE
    const side = step === TOWER_STEPS ? TOWER_TOP_SIDE : TOWER_STEP_SIDE
    boxes.push(standingBox(x, TOWER_ROW, side, step, side))
  }
  const top = COURSE_LEFT + (TOWER_STEPS - 1) * TOWER_STEP_SIDE
  labels.push({
    text: `${TOWER_STEPS} m tower`,
    at: [top, 0, TOWER_ROW + TOWER_TOP_SIDE / 2 + LABEL_AHEAD],
  })
}

function addLowCeiling(boxes: PlaytestBox[], labels: PlaytestLabel[]) {
  const half = CEILING_SIDE / 2 - PILLAR_SIDE / 2
  const centerX = CEILING_LEFT + CEILING_SIDE / 2
  boxes.push({
    center: [centerX, CEILING_HEIGHT + CEILING_THICKNESS / 2, TOWER_ROW],
    size: [CEILING_SIDE, CEILING_THICKNESS, CEILING_SIDE],
    tilt: 0,
  })
  for (const sideX of [-half, half]) {
    for (const sideZ of [-half, half]) {
      boxes.push(
        standingBox(centerX + sideX, TOWER_ROW + sideZ, PILLAR_SIDE, CEILING_HEIGHT, PILLAR_SIDE),
      )
    }
  }
  labels.push({
    text: `${CEILING_HEIGHT} m ceiling`,
    at: [centerX, 0, TOWER_ROW + CEILING_SIDE / 2 + LABEL_AHEAD],
  })
}
