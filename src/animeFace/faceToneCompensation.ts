import {
  ACESFilmicToneMapping,
  CineonToneMapping,
  LinearToneMapping,
  Matrix3,
  ReinhardToneMapping,
  type ToneMapping,
} from "three"
import { clamp, float, mat3, max, min, pow, select, sqrt, uniform, vec3 } from "three/tsl"
import type { Node } from "three/webgpu"

type Vec3Node = Node<"vec3">

const FOLLOWING = 0

const INVERTIBLE = [
  LinearToneMapping,
  ReinhardToneMapping,
  CineonToneMapping,
  ACESFilmicToneMapping,
]

const ALMOST_WHITE = 0.999

const LOWEST_EXPOSURE = 1e-4

const CINEON_GAMMA = 2.2

const CINEON_SQUARE = 6.2

const CINEON_LINEAR_TOP = 0.5

const CINEON_LINEAR_BOTTOM = 1.7

const CINEON_CONSTANT = 0.06

const CINEON_BLACK = 0.004

const ACES_EXPOSURE_SCALE = 0.6

const ACES_TOP_LINEAR = 0.0245786

const ACES_TOP_CONSTANT = 0.000090537

const ACES_BOTTOM_SQUARE = 0.983729

const ACES_BOTTOM_LINEAR = 0.432951 * ACES_BOTTOM_SQUARE

const ACES_BOTTOM_CONSTANT = 0.238081

const ACES_HIGHEST_FIT = 1

const ACES_INPUT = new Matrix3().set(
  0.59719,
  0.35458,
  0.04823,
  0.076,
  0.90834,
  0.01566,
  0.0284,
  0.13383,
  0.83777,
)

const ACES_OUTPUT = new Matrix3().set(
  1.60475,
  -0.53108,
  -0.07367,
  -0.10208,
  1.10813,
  -0.00605,
  -0.00327,
  -0.07276,
  1.07602,
)

export function createToneCompensation() {
  return { toneMapping: uniform(FOLLOWING), exposure: uniform(1) }
}

export type ToneCompensation = ReturnType<typeof createToneCompensation>

export function canCompensate(toneMapping: ToneMapping) {
  return INVERTIBLE.includes(toneMapping as (typeof INVERTIBLE)[number])
}

export function compensate(color: Vec3Node, compensation: ToneCompensation): Vec3Node {
  const exposure = max(compensation.exposure, LOWEST_EXPOSURE)
  const shown = min(color, ALMOST_WHITE)
  const is = (toneMapping: ToneMapping) => compensation.toneMapping.equal(toneMapping)
  return select(
    is(LinearToneMapping),
    shown.div(exposure),
    select(
      is(ReinhardToneMapping),
      shown.div(float(1).sub(shown)).div(exposure),
      select(
        is(CineonToneMapping),
        beforeCineon(shown, exposure),
        select(is(ACESFilmicToneMapping), beforeAces(shown, exposure), color),
      ),
    ),
  )
}

function positiveRoot(a: Vec3Node, b: Vec3Node, c: Vec3Node) {
  return b
    .negate()
    .add(sqrt(b.mul(b).sub(a.mul(c).mul(4))))
    .div(a.mul(2))
}

function beforeCineon(shown: Vec3Node, exposure: Node<"float">) {
  const target = pow(shown, vec3(1 / CINEON_GAMMA))
  const a = float(1).sub(target).mul(CINEON_SQUARE)
  const b = float(CINEON_LINEAR_TOP).sub(target.mul(CINEON_LINEAR_BOTTOM))
  const c = target.mul(CINEON_CONSTANT).negate()
  return positiveRoot(vec3(a), vec3(b), vec3(c)).add(CINEON_BLACK).div(exposure)
}

function beforeAces(shown: Vec3Node, exposure: Node<"float">) {
  const fitted = clamp(
    mat3(ACES_OUTPUT.clone().invert()).mul(shown),
    0,
    ACES_HIGHEST_FIT,
  ) as unknown as Vec3Node
  const a = float(1).sub(fitted.mul(ACES_BOTTOM_SQUARE))
  const b = float(ACES_TOP_LINEAR).sub(fitted.mul(ACES_BOTTOM_LINEAR))
  const c = float(ACES_TOP_CONSTANT).add(fitted.mul(ACES_BOTTOM_CONSTANT)).negate()
  const beforeFit = positiveRoot(vec3(a), vec3(b), vec3(c))
  return mat3(ACES_INPUT.clone().invert())
    .mul(beforeFit)
    .mul(ACES_EXPOSURE_SCALE)
    .div(exposure) as unknown as Vec3Node
}
