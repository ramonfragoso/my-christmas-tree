export const GLOBE = {
  width: 400,
  height: 440,
  centerX: 200,
  centerY: 188,
  radius: 158,
}

type Flake = {
  x: number
  y: number
  across: number
  down: number
  size: number
  drift: number
  resting: number
}

const FLAKES = 110

const CALM_FLAKES = 45

const HILL_TOP = 286

const HILL_CURVE = 0.0016

const FALL_SPEED = 26

const DRAG = 1.6

const DRIFT_PUSH = 34

const SHAKE_PUSH = 620

const RESTS_FOR = 5

const EDGE = 8

export function createGlobeSnow(calm: boolean) {
  const flakes = Array.from({ length: calm ? CALM_FLAKES : FLAKES }, createFlake)
  let time = 0

  return {
    shake(across = 0, down = -1) {
      for (const flake of flakes) {
        const push = SHAKE_PUSH * (0.35 + Math.random() * 0.65)
        flake.resting = 0
        flake.across += (across * 0.8 + (Math.random() - 0.5) * 1.4) * push
        flake.down += (down * 0.7 - Math.random() * 0.8) * push
      }
    },
    step(seconds: number) {
      time += seconds
      for (const flake of flakes) move(flake, seconds, time)
    },
    draw(context: CanvasRenderingContext2D) {
      context.clearRect(0, 0, GLOBE.width, GLOBE.height)
      context.fillStyle = "#ffffff"
      for (const { x, y, size } of flakes) {
        context.globalAlpha = 0.65 + size * 0.09
        context.beginPath()
        context.arc(x, y, size, 0, Math.PI * 2)
        context.fill()
      }
      context.globalAlpha = 1
    },
  }
}

function createFlake(): Flake {
  const angle = Math.random() * Math.PI * 2
  const reach = Math.sqrt(Math.random()) * (GLOBE.radius - EDGE)
  return {
    x: GLOBE.centerX + Math.cos(angle) * reach,
    y: Math.min(GLOBE.centerY + Math.sin(angle) * reach, HILL_TOP),
    across: 0,
    down: FALL_SPEED,
    size: 1.3 + Math.random() * 2.4,
    drift: Math.random() * Math.PI * 2,
    resting: 0,
  }
}

function move(flake: Flake, seconds: number, time: number) {
  if (flake.resting > 0) {
    flake.resting -= seconds
    if (flake.resting <= 0) returnToTop(flake)
    return
  }
  const keep = Math.exp(-DRAG * seconds)
  const sway = Math.sin(time * 1.3 + flake.drift) * DRIFT_PUSH
  flake.across = flake.across * keep + sway * seconds
  flake.down = FALL_SPEED * (0.6 + flake.size * 0.25) * (1 - keep) + flake.down * keep
  flake.x += flake.across * seconds
  flake.y += flake.down * seconds
  keepInGlass(flake)
  const ground = HILL_TOP + (flake.x - GLOBE.centerX) ** 2 * HILL_CURVE
  if (flake.y < ground || flake.down <= 0) return
  flake.y = ground
  flake.across = 0
  flake.down = 0
  flake.resting = RESTS_FOR * (0.3 + Math.random())
}

function keepInGlass(flake: Flake) {
  const right = flake.x - GLOBE.centerX
  const below = flake.y - GLOBE.centerY
  const reach = Math.hypot(right, below)
  const limit = GLOBE.radius - EDGE
  if (reach <= limit) return
  const outX = right / reach
  const outY = below / reach
  flake.x = GLOBE.centerX + outX * limit
  flake.y = GLOBE.centerY + outY * limit
  const outward = flake.across * outX + flake.down * outY
  if (outward <= 0) return
  flake.across -= 1.5 * outward * outX
  flake.down -= 1.5 * outward * outY
}

function returnToTop(flake: Flake) {
  const across = (Math.random() - 0.5) * GLOBE.radius * 1.3
  flake.x = GLOBE.centerX + across
  flake.y = GLOBE.centerY - Math.sqrt((GLOBE.radius - EDGE) ** 2 - across ** 2)
  flake.across = 0
  flake.down = FALL_SPEED
  flake.resting = 0
}
