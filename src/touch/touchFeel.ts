export const touchFeel = {
  dragThatLooks: 0,
  stickFloats: true,
  stickFollows: true,
  stickRadius: 1,
  stickSide: 0,
  deadZone: 0,
  fullTiltAt: 1,
  buzzes: false,
}

export type TouchFeel = typeof touchFeel

export function setTouchFeel(feel: TouchFeel) {
  for (const key of Object.keys(touchFeel) as (keyof TouchFeel)[]) {
    Object.assign(touchFeel, { [key]: feel[key] })
  }
}
