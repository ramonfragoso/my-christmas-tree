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
  starCatch: { url: "/sounds/star_catch.ogg", volume: 0.45 },
  starStation: { url: "/sounds/star_station.ogg", volume: 0.45 },
  uiHover: { url: "/sounds/ui_hover.ogg", volume: 0.1 },
  uiPress: { url: "/sounds/ui_press.ogg", volume: 0.18 },
  uiConfirm: { url: "/sounds/ui_confirm.ogg", volume: 0.16 },
  uiBack: { url: "/sounds/ui_back.ogg", volume: 0.16 },
  uiJingle: { url: "/sounds/ui_jingle.ogg", volume: 0.12 },
  uiCurtain: { url: "/sounds/ui_curtain.ogg", volume: 0.22 },
  uiStarCount: { url: "/sounds/ui_star_count.ogg", volume: 0.2 },
  uiRefuse: { url: "/sounds/ui_refuse.ogg", volume: 0.2 },
  uiAppear: { url: "/sounds/ui_appear.ogg", volume: 0.2 },
  countdownBeep: { url: "/sounds/countdown_beep.ogg", volume: 0.42 },
  countdownGo: { url: "/sounds/countdown_go.ogg", volume: 0.46 },
  uiReturn: { url: "/sounds/ui_return.ogg", volume: 0.2 },
} satisfies Record<string, SoundSpec>

export type SoundName = keyof typeof SOUNDS
