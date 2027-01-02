import type { InputDevice } from "@/input/inputDevice"

export type Control =
  | "walk"
  | "look"
  | "jump"
  | "interact"
  | "aim"
  | "throw"
  | "music"
  | "checkpoint"
  | "startOver"
  | "pause"
  | "confirm"
  | "cancel"
  | "choose"
  | "pageLeft"
  | "pageRight"

export type PadColor = "green" | "red" | "blue" | "yellow" | "pink"

export type Glyph =
  | { kind: "key"; label: string }
  | { kind: "mouse"; part: "left" | "right" | "move" }
  | { kind: "face"; label: string; color: PadColor }
  | { kind: "shoulder"; label: string }
  | { kind: "stick"; label: string }
  | { kind: "start"; label: string }
  | { kind: "dpad" }
  | { kind: "finger"; icon: FingerIcon }

export type FingerIcon =
  "stick" | "drag" | "tap" | "jump" | "aim" | "throw" | "interact" | "music" | "pause"

type ControlGlyphs = Record<Control, readonly Glyph[]>

const key = (label: string): Glyph => ({ kind: "key", label })

const face = (label: string, color: PadColor): Glyph => ({ kind: "face", label, color })

const shoulder = (label: string): Glyph => ({ kind: "shoulder", label })

const finger = (icon: FingerIcon): Glyph => ({ kind: "finger", icon })

export const CONTROL_GLYPHS: Record<InputDevice, ControlGlyphs> = {
  keyboard: {
    walk: [key("W"), key("A"), key("S"), key("D")],
    look: [{ kind: "mouse", part: "move" }],
    jump: [key("Space")],
    interact: [key("E")],
    aim: [{ kind: "mouse", part: "right" }],
    throw: [{ kind: "mouse", part: "left" }],
    music: [key("M")],
    checkpoint: [key("R")],
    startOver: [key("Shift"), key("R")],
    pause: [key("Esc")],
    confirm: [key("Enter")],
    cancel: [key("Esc")],
    choose: [key("↑"), key("↓")],
    pageLeft: [key("PgUp")],
    pageRight: [key("PgDn")],
  },
  xbox: {
    walk: [{ kind: "stick", label: "L" }],
    look: [{ kind: "stick", label: "R" }],
    jump: [face("A", "green")],
    interact: [face("X", "blue")],
    aim: [shoulder("LT")],
    throw: [shoulder("RT")],
    music: [face("Y", "yellow")],
    checkpoint: [face("B", "red")],
    startOver: [shoulder("LB"), face("B", "red")],
    pause: [{ kind: "start", label: "≡" }],
    confirm: [face("A", "green")],
    cancel: [face("B", "red")],
    choose: [{ kind: "dpad" }],
    pageLeft: [shoulder("LB")],
    pageRight: [shoulder("RB")],
  },
  playstation: {
    walk: [{ kind: "stick", label: "L" }],
    look: [{ kind: "stick", label: "R" }],
    jump: [face("cross", "blue")],
    interact: [face("square", "pink")],
    aim: [shoulder("L2")],
    throw: [shoulder("R2")],
    music: [face("triangle", "green")],
    checkpoint: [face("circle", "red")],
    startOver: [shoulder("L1"), face("circle", "red")],
    pause: [{ kind: "start", label: "Options" }],
    confirm: [face("cross", "blue")],
    cancel: [face("circle", "red")],
    choose: [{ kind: "dpad" }],
    pageLeft: [shoulder("L1")],
    pageRight: [shoulder("R1")],
  },
  touch: {
    walk: [finger("stick")],
    look: [finger("drag")],
    jump: [finger("jump")],
    interact: [finger("interact")],
    aim: [finger("aim")],
    throw: [finger("throw")],
    music: [finger("music")],
    checkpoint: [],
    startOver: [],
    pause: [finger("pause")],
    confirm: [finger("tap")],
    cancel: [finger("tap")],
    choose: [finger("tap")],
    pageLeft: [],
    pageRight: [],
  },
}
