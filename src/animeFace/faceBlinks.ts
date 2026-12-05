const BLINK_SECONDS = 0.17

const FIRST_AUTO_BLINK_AT = 1.2

const DOUBLE_BLINK_CHANCE = 0.2

const DOUBLE_BLINK_DELAY = 0.24

const SHORTEST_BLINK_GAP = 2

const BLINK_GAP_SPREAD = 3.5

const CLOSING_SHARE = 0.4

const EYES_OPEN = 1

type Blink = { start: number; duration: number }

export type Blinking = { blinks: Blink[]; nextAutoBlink: number }

export function createBlinking(): Blinking {
  return { blinks: [], nextAutoBlink: FIRST_AUTO_BLINK_AT }
}

export function queueBlink(blinking: Blinking, now: number, delay = 0) {
  blinking.blinks.push({ start: now + delay, duration: BLINK_SECONDS })
}

export function blinkWhenDue(blinking: Blinking, now: number) {
  if (now <= blinking.nextAutoBlink) return
  queueBlink(blinking, now)
  if (Math.random() < DOUBLE_BLINK_CHANCE) queueBlink(blinking, now, DOUBLE_BLINK_DELAY)
  blinking.nextAutoBlink = now + SHORTEST_BLINK_GAP + Math.random() * BLINK_GAP_SPREAD
}

export function eyeOpenness(blinking: Blinking, now: number) {
  let openness = EYES_OPEN
  const { blinks } = blinking
  for (let index = blinks.length - 1; index >= 0; index--) {
    const progress = (now - blinks[index].start) / blinks[index].duration
    if (progress < 0) continue
    if (progress >= 1) {
      blinks.splice(index, 1)
      continue
    }
    openness = Math.min(openness, blinkCurve(progress))
  }
  return openness
}

function blinkCurve(progress: number) {
  if (progress < CLOSING_SHARE) return 1 - progress / CLOSING_SHARE
  return (progress - CLOSING_SHARE) / (1 - CLOSING_SHARE)
}
