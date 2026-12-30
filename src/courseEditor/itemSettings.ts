import type { Piece, Prop } from "@/courses/course"
import { BALL_KIND_NAMES, BALL_KINDS } from "@/plungers/ballKinds"
import { canBeLoose, PLANK_VARIANTS, WRAP_NAMES, WRAPS } from "@/props/propKinds"
import { FIRST_STAR, STAR_KINDS, STAR_NAMES } from "@/stars/starKinds"
import { SURFACES } from "@/surfaces/surfaceNames"
import { type CourseItem, isPiece, isProp } from "./courseItems"
import { toggleGridSnap, toggleProximitySnap } from "./editorMode"
import { changeLifted, type LiftView } from "./lift"

export type SettingRow = {
  name: string
  choices: readonly string[]
  chosen: number
  choose: (choice: number) => void
}

const OFF_ON = ["Off", "On"]

const SURFACE_CHOICES = [undefined, ...SURFACES.map(({ id }) => id)]

const SURFACE_NAMES = ["None", ...SURFACES.map(({ name }) => name)]

export type Snaps = { grid: boolean; nearby: boolean }

export function settingRowsOf(view: LiftView | null, snaps: Snaps): SettingRow[] {
  const items = view?.templates ?? []
  const pieces = items.filter(isPiece)
  const props = items.filter(isProp)
  return [
    ...(pieces.length > 0 ? surfaceRows(pieces) : []),
    ...(props.length > 0 ? propRows(props) : []),
    toggleRow("Grid Snap", snaps.grid, toggleGridSnap),
    toggleRow("Proximity Snap", snaps.nearby, toggleProximitySnap),
  ]
}

function surfaceRows(pieces: readonly Piece[]): SettingRow[] {
  const rows: SettingRow[] = [
    {
      name: "Surface",
      choices: SURFACE_NAMES,
      chosen: SURFACE_CHOICES.indexOf(pieces[0].surface),
      choose: (choice) => changePieces((piece) => ({ ...piece, surface: SURFACE_CHOICES[choice] })),
    },
  ]
  if (!pieces.some(({ surface }) => surface)) return rows
  return [
    ...rows,
    {
      name: "Pattern turned 90°",
      choices: OFF_ON,
      chosen: pieces.every(({ surface, surfaceTurned }) => !surface || surfaceTurned) ? 1 : 0,
      choose: (choice) =>
        changePieces((piece) => ({ ...piece, surfaceTurned: choice === 1 ? true : undefined })),
    },
  ]
}

function propRows(props: readonly Prop[]): SettingRow[] {
  const rows: SettingRow[] = []
  const freeable = props.filter(({ kind }) => canBeLoose(kind))
  if (freeable.length > 0) {
    rows.push({
      name: "Placed",
      choices: ["Static", "Loose"],
      chosen: freeable.every(({ loose }) => loose) ? 1 : 0,
      choose: (choice) =>
        changeProps((prop) =>
          choice === 1 && canBeLoose(prop.kind) ? { ...prop, loose: true } : withoutLoose(prop),
        ),
    })
  }
  const kind = props.every((prop) => prop.kind === props[0].kind) ? props[0].kind : null
  if (kind === "plank") {
    rows.push({
      name: "Plank",
      choices: PLANK_VARIANTS.map((variant) => `Plank ${variant}`),
      chosen: PLANK_VARIANTS.indexOf(props[0].variant ?? PLANK_VARIANTS[0]),
      choose: (choice) => changeProps((prop) => ({ ...prop, variant: PLANK_VARIANTS[choice] })),
    })
  } else if (kind === "gift-box") {
    rows.push({
      name: "Wrap",
      choices: WRAPS.map((wrap) => WRAP_NAMES[wrap]),
      chosen: WRAPS.indexOf(props[0].wrap ?? WRAPS[0]),
      choose: (choice) => changeProps((prop) => ({ ...prop, wrap: WRAPS[choice] })),
    })
  } else if (kind === "plunger") {
    rows.push({
      name: "Ball Kind",
      choices: BALL_KINDS.map((ballKind) => BALL_KIND_NAMES[ballKind]),
      chosen: BALL_KINDS.indexOf(props[0].ballKind ?? BALL_KINDS[0]),
      choose: (choice) => changeProps((prop) => ({ ...prop, ballKind: BALL_KINDS[choice] })),
    })
  } else if (kind === "star") {
    rows.push({
      name: "Star",
      choices: STAR_KINDS.map((star) => STAR_NAMES[star]),
      chosen: STAR_KINDS.indexOf(props[0].star?.kind ?? FIRST_STAR),
      choose: (choice) =>
        changeProps((prop) =>
          prop.star ? { ...prop, star: { ...prop.star, kind: STAR_KINDS[choice] } } : prop,
        ),
    })
  }
  return rows
}

function toggleRow(name: string, on: boolean, toggle: () => void): SettingRow {
  return {
    name,
    choices: OFF_ON,
    chosen: on ? 1 : 0,
    choose: (choice) => {
      if (choice !== (on ? 1 : 0)) toggle()
    },
  }
}

function changePieces(change: (piece: Piece) => Piece) {
  changeLifted((item: CourseItem) => (isPiece(item) ? change(item) : item))
}

function changeProps(change: (prop: Prop) => Prop) {
  changeLifted((item: CourseItem) => (isProp(item) ? change(item) : item))
}

function withoutLoose({ loose, ...prop }: Prop): Prop {
  return prop
}
