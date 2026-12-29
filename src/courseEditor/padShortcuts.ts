import type { PadControl } from "@/input/padButtons"
import { isResizable } from "@/props/propKinds"
import type { PadModifier } from "./padState"
import type { Shortcut } from "./editorShortcuts"
import type { LiftView } from "./lift"
import { isProp } from "./courseItems"

export type PadFamily = "xbox" | "playstation"

export type PadGuideState = {
  family: PadFamily
  playing: boolean
  picking: boolean
  setting: boolean
  lift: LiftView | null
  modifier: PadModifier
}

type Glyph = PadControl | "leftStick" | "rightStick" | "dpad"

const GLYPHS: Record<PadFamily, Record<Glyph, string>> = {
  xbox: {
    south: "A",
    east: "B",
    west: "X",
    north: "Y",
    leftBumper: "LB",
    rightBumper: "RB",
    leftTrigger: "LT",
    rightTrigger: "RT",
    select: "Select",
    start: "Start",
    leftStickPress: "LS click",
    rightStickPress: "RS click",
    dpadUp: "D-pad ↑",
    dpadDown: "D-pad ↓",
    dpadLeft: "D-pad ←",
    dpadRight: "D-pad →",
    leftStick: "Left stick",
    rightStick: "Right stick",
    dpad: "D-pad",
  },
  playstation: {
    south: "✕",
    east: "○",
    west: "□",
    north: "△",
    leftBumper: "L1",
    rightBumper: "R1",
    leftTrigger: "L2",
    rightTrigger: "R2",
    select: "Create",
    start: "Options",
    leftStickPress: "L3",
    rightStickPress: "R3",
    dpadUp: "D-pad ↑",
    dpadDown: "D-pad ↓",
    dpadLeft: "D-pad ←",
    dpadRight: "D-pad →",
    leftStick: "Left stick",
    rightStick: "Right stick",
    dpad: "D-pad",
  },
}

export function padShortcuts(state: PadGuideState): Shortcut[] {
  const glyph = (control: Glyph) => GLYPHS[state.family][control]
  const pair = (first: Glyph, second: Glyph) => `${glyph(first)} / ${glyph(second)}`
  const line = (keys: string, does: string) => ({ keys, does })
  const play = line(
    glyph("start"),
    state.lift
      ? "Cancel the Lift and play from here; hold: from the Spawn"
      : "Play from here; hold: from the Spawn",
  )
  const save = line(glyph("select"), "Save")
  if (state.playing) return [line(glyph("start"), "Back to Edit")]
  if (state.picking) {
    return [
      line(`${glyph("dpad")} / ${glyph("leftStick")}`, "Move"),
      line(glyph("south"), "Add it to your hand"),
      line(pair("east", "north"), "Close"),
    ]
  }
  if (state.setting) {
    return [
      line(pair("dpadUp", "dpadDown"), "Choose a setting"),
      line(pair("dpadLeft", "dpadRight"), "Change it"),
      line(pair("east", "north"), "Close"),
    ]
  }
  const flight = [
    line(glyph("leftStick"), "Fly, staying level"),
    line(glyph("rightStick"), "Look"),
    line(pair("rightBumper", "leftBumper"), "Up / down"),
    line(glyph("leftStickPress"), "Fast flight on / off"),
  ]
  const { lift } = state
  if (!lift) {
    return [
      ...flight,
      line(glyph("south"), "Lift what the crosshair is on (all marked if it is marked)"),
      line(glyph("west"), "Lift a copy"),
      line(glyph("north"), "Add a Piece or Prop"),
      line(glyph("rightStickPress"), "Mark / unmark"),
      line(glyph("east"), "Clear marks; hold: delete"),
      line(pair("dpadLeft", "dpadRight"), "Undo / redo"),
      save,
      play,
    ]
  }
  if (state.modifier === "turn") {
    return [
      line(`${glyph("rightTrigger")} + ${glyph("rightStick")} ← →`, "Turn"),
      ...(lift.spawn
        ? []
        : [
            line(`${glyph("rightTrigger")} + ${glyph("rightStick")} ↑ ↓`, "Tilt away / toward you"),
          ]),
      ...(lift.spawn
        ? []
        : [line(`${glyph("rightTrigger")} + ${glyph("rightStickPress")}`, "Stand upright")]),
    ]
  }
  if (state.modifier === "size") return sizeShortcuts(lift, glyph)
  return [
    line(glyph("south"), "Place"),
    ...(lift.spawn ? [] : [line(glyph("west"), "Stamp: place one and keep a copy")]),
    line(glyph("east"), lift.spawn ? "Cancel" : "Cancel; hold: delete"),
    line(glyph("north"), "Settings"),
    line(pair("dpadUp", "dpadDown"), "Raise / lower"),
    line(
      pair("dpadLeft", "dpadRight"),
      lift.floating ? "Push away / pull closer" : "Push / pull (in the air)",
    ),
    line(`${glyph("rightTrigger")} + ${glyph("rightStick")}`, "Turn and tilt"),
    line(`${glyph("leftTrigger")} + ${glyph("rightStick")}`, "Size"),
    ...flight,
    save,
    play,
  ]
}

function sizeShortcuts(lift: LiftView, glyph: (control: Glyph) => string): Shortcut[] {
  const only = lift.templates.length === 1 && !lift.spawn ? lift.templates[0] : null
  const held = glyph("leftTrigger")
  if (!only) return [{ keys: held, does: "Size works on one Piece or Prop at a time" }]
  if (isProp(only)) {
    if (only.kind === "plunger") return [{ keys: held, does: "Leva Plunger sizes every Plunger" }]
    if (!isResizable(only.kind)) return [{ keys: held, does: "This Prop has one size" }]
    return [{ keys: `${held} + ${glyph("rightStick")} ↑ ↓`, does: "Scale" }]
  }
  return [
    { keys: `${held} + ${glyph("rightStick")} ← →`, does: "Width across the view" },
    { keys: `${held} + ${glyph("rightStick")} ↑ ↓`, does: "Height" },
    { keys: `${held} + ${glyph("dpadUp")} / ${glyph("dpadDown")}`, does: "Depth" },
  ]
}
