export type SoundSpec = { url: string; volume: number }

export const SOUNDS = {
  step: { url: "/sounds/step.ogg", volume: 0.35 },
  fall: { url: "/sounds/fall.ogg", volume: 0.9 },
  swish: { url: "/sounds/swish.ogg", volume: 0.3 },
  ledgeGrab: { url: "/sounds/ledge_grab.ogg", volume: 0.5 },
  grab: { url: "/sounds/grab.ogg", volume: 0.5 },
  throw: { url: "/sounds/throw.ogg", volume: 0.5 },
  charging: { url: "/sounds/charging.ogg", volume: 0.35 },
  blades: { url: "/sounds/blades.ogg", volume: 0.25 },
} satisfies Record<string, SoundSpec>

export type SoundName = keyof typeof SOUNDS
