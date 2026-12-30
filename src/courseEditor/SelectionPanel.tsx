import type { Vector3Tuple } from "three"
import type { Piece, PieceShape, Prop, Spawn } from "@/courses/course"
import { BALL_KIND_NAMES, BALL_KINDS } from "@/plungers/ballKinds"
import {
  canBeLoose,
  isResizable,
  PLANK_VARIANTS,
  PROP_NAMES,
  type PropKind,
  WRAP_NAMES,
  WRAPS,
} from "@/props/propKinds"
import { FIRST_STAR, STAR_KINDS, STAR_NAMES } from "@/stars/starKinds"
import type { CourseDraft } from "./courseDraft"
import { type CourseItem, isPiece, isProp, itemAt } from "./courseItems"
import { nameGroup } from "./groupNaming"
import { NumberField } from "./NumberField"
import {
  type Axis,
  type ItemField,
  setItemValue,
  setSpawnPosition,
  setSpawnYaw,
} from "./pieceEditing"
import {
  setBallKind,
  setPlankVariant,
  setPropScale,
  setSelectedScale,
  setStarKind,
  setStatic,
  setWrap,
} from "./propEditing"
import { createSelectionGroup } from "./selectionGroups"
import { SurfacePicker } from "./SurfacePicker"
import {
  setTetherPoint,
  setTetherSlack,
  startTyingTether,
  stopTyingTether,
  untieTether,
  useTetherPlacing,
} from "./tetherEditing"
import { TacticalButton } from "./TacticalButton"
import { PanelSection, TacticalPanel } from "./TacticalPanel"

const AXES: { axis: Axis; label: string }[] = [
  { axis: 0, label: "x" },
  { axis: 1, label: "y" },
  { axis: 2, label: "z" },
]

const PIECE_FIELDS: { field: ItemField; title: string }[] = [
  { field: "position", title: "Position (m)" },
  { field: "rotation", title: "Rotation (°)" },
  { field: "size", title: "Size (m)" },
]

const PROP_FIELDS: { field: "position" | "rotation"; title: string }[] = [
  { field: "position", title: "Position (m)" },
  { field: "rotation", title: "Rotation (°)" },
]

const LOOK_TITLES: Partial<Record<PropKind, string>> = {
  "gift-box": "Wrap",
  plunger: "Ball Kind",
  plank: "Shape",
  star: "Star",
}

const SHAPE_NAMES: Record<PieceShape, string> = {
  box: "Box",
  ramp: "Ramp",
  cylinder: "Cylinder",
}

const PANEL_STYLE = "flex w-72 flex-col gap-2.5"

const TITLE_STYLE = "font-semibold tracking-wider text-[var(--tactical-amber)] uppercase"

const NOTE_STYLE = "text-[12px] text-white/40"

const MIXED = "Mixed"

type LookChoice = { id: string; name: string; choose: () => void }

export function SelectionPanel({ draft }: { draft: CourseDraft }) {
  const { selection, course } = draft
  if (selection === "spawn") return <SpawnPanel spawn={course.spawn} />
  if (selection.length === 0) return null
  if (selection.length === 1) {
    const index = selection[0]
    const item = itemAt(course, index)
    if (isProp(item)) {
      return <PropPanel prop={item} index={index} number={index - course.pieces.length + 1} />
    }
    return <PiecePanel piece={item} index={index} />
  }
  return <ItemsPanel items={selection.map((index) => itemAt(course, index))} />
}

function PiecePanel({ piece, index }: { piece: Piece; index: number }) {
  return (
    <TacticalPanel className={PANEL_STYLE}>
      <h2 className={TITLE_STYLE}>
        {SHAPE_NAMES[piece.shape]} {index + 1}
      </h2>
      {PIECE_FIELDS.map(({ field, title }) => (
        <TripleRow
          key={field}
          title={title}
          values={piece[field]}
          lockedAxis={field === "size" && piece.shape === "cylinder" ? 2 : null}
          onCommit={(axis, value) => setItemValue(index, field, axis, value)}
        />
      ))}
      {piece.shape === "cylinder" && (
        <p className={NOTE_STYLE}>A Cylinder&apos;s depth follows its width.</p>
      )}
      <SurfacePicker pieces={[piece]} />
    </TacticalPanel>
  )
}

const ONE_SIZE_NOTES: Partial<Record<Prop["kind"], string>> = {
  plunger: "A Plunger takes its size from Leva Plunger.",
  "plunger-machine":
    "A Plunger Machine has one size, fitted to the Ball, and is always static. It spits where its Iris faces.",
}

type PropPanelProps = { prop: Prop; index: number; number: number }

function PropPanel({ prop, index, number }: PropPanelProps) {
  return (
    <TacticalPanel className={PANEL_STYLE}>
      <h2 className={TITLE_STYLE}>
        {PROP_NAMES[prop.kind]} {number}
      </h2>
      {PROP_FIELDS.map(({ field, title }) => (
        <TripleRow
          key={field}
          title={title}
          values={prop[field]}
          lockedAxis={null}
          onCommit={(axis, value) => setItemValue(index, field, axis, value)}
        />
      ))}
      {!isResizable(prop.kind) ? (
        <p className={NOTE_STYLE}>{ONE_SIZE_NOTES[prop.kind]}</p>
      ) : (
        <PanelSection title="Scale (×)">
          <NumberField
            label="s"
            title="Scale"
            value={prop.scale}
            onCommit={(value) => setPropScale(index, value)}
          />
        </PanelSection>
      )}
      {canBeLoose(prop.kind) && <StaticToggle props={[prop]} />}
      <PropLooks props={[prop]} />
      {prop.kind === "target" && <TetherSection prop={prop} index={index} />}
    </TacticalPanel>
  )
}

function TetherSection({ prop, index }: { prop: Prop; index: number }) {
  const placing = useTetherPlacing() === index
  const { tether } = prop

  return (
    <PanelSection title={`Tether · ${tether ? "Tied" : "None"}`}>
      {placing ? (
        <>
          <p className={NOTE_STYLE}>Click where to tie it. Esc cancels.</p>
          <TacticalButton onClick={stopTyingTether}>Cancel</TacticalButton>
        </>
      ) : (
        <div className="flex gap-1">
          <TacticalButton className="flex-1" onClick={() => startTyingTether(index)}>
            {tether ? "Move Tether Point" : "Tie Tether"}
          </TacticalButton>
          {tether && (
            <TacticalButton tone="danger" onClick={() => untieTether(index)}>
              Untie
            </TacticalButton>
          )}
        </div>
      )}
      {tether && (
        <>
          <TripleRow
            title="Tether Point (m)"
            values={tether.to}
            lockedAxis={null}
            onCommit={(axis, value) => setTetherPoint(index, axis, value)}
          />
          <PanelSection title="Slack (share of its length)">
            <NumberField
              label="×"
              title="Tether slack"
              value={tether.slack}
              onCommit={(value) => setTetherSlack(index, value)}
            />
          </PanelSection>
        </>
      )}
    </PanelSection>
  )
}

function ItemsPanel({ items }: { items: readonly CourseItem[] }) {
  const pieces = items.filter(isPiece)
  const props = items.filter(isProp)
  const scaled = props.filter(({ kind }) => isResizable(kind))
  const freeable = props.filter(({ kind }) => canBeLoose(kind))
  const sharedScale = scaled.every(({ scale }) => scale === scaled[0]?.scale)
    ? scaled[0]?.scale
    : null

  return (
    <TacticalPanel className={PANEL_STYLE}>
      <h2 className={TITLE_STYLE}>{countOf(pieces.length, props.length)} selected</h2>
      {pieces.length > 0 && <SurfacePicker pieces={pieces} />}
      {freeable.length > 0 && <StaticToggle props={freeable} />}
      {pieces.length === 0 && sharedScale != null && (
        <PanelSection title="Scale (×)">
          <NumberField label="s" title="Scale" value={sharedScale} onCommit={setSelectedScale} />
        </PanelSection>
      )}
      {pieces.length === 0 && <PropLooks props={props} />}
      <PanelSection title="Selection group">
        <TacticalButton onClick={createAndName}>Create selection group</TacticalButton>
      </PanelSection>
    </TacticalPanel>
  )
}

function StaticToggle({ props }: { props: readonly Prop[] }) {
  const staying = props.filter(({ loose }) => !loose).length
  const allStatic = staying === props.length
  const shown = allStatic ? "Static" : staying === 0 ? "Loose" : MIXED

  return (
    <PanelSection title={`Physics · ${shown}`}>
      <TacticalButton active={allStatic} onClick={() => setStatic(!allStatic)}>
        Static
      </TacticalButton>
      <p className={NOTE_STYLE}>
        {allStatic
          ? "Holds still where placed; a Grab frees a Crate, Gift Box or Plunger."
          : "Loose: falls, tumbles and is pushed around when the Course is played."}
      </p>
    </PanelSection>
  )
}

function PropLooks({ props }: { props: readonly Prop[] }) {
  const kind = props[0]?.kind
  if (!kind || props.some((prop) => prop.kind !== kind)) return null
  const looks = lookChoicesOf(kind)
  if (looks.length === 0) return null
  const worn = props.map(lookIdOf)
  const alike = worn.every((id) => id === worn[0])
  const title = LOOK_TITLES[kind]

  return (
    <PanelSection
      title={`${title} · ${alike ? looks.find(({ id }) => id === worn[0])?.name : MIXED}`}
    >
      <div className="grid grid-cols-3 gap-1">
        {looks.map(({ id, name, choose }) => (
          <TacticalButton key={id} active={alike && worn[0] === id} onClick={choose}>
            {name}
          </TacticalButton>
        ))}
      </div>
    </PanelSection>
  )
}

function lookChoicesOf(kind: Prop["kind"]): LookChoice[] {
  if (kind === "gift-box") {
    return WRAPS.map((wrap) => ({ id: wrap, name: WRAP_NAMES[wrap], choose: () => setWrap(wrap) }))
  }
  if (kind === "plunger") {
    return BALL_KINDS.map((ballKind) => ({
      id: ballKind,
      name: BALL_KIND_NAMES[ballKind],
      choose: () => setBallKind(ballKind),
    }))
  }
  if (kind === "plank") {
    return PLANK_VARIANTS.map((variant) => ({
      id: String(variant),
      name: `Plank ${variant}`,
      choose: () => setPlankVariant(variant),
    }))
  }
  if (kind === "star") {
    return STAR_KINDS.map((star) => ({
      id: star,
      name: STAR_NAMES[star],
      choose: () => setStarKind(star),
    }))
  }
  return []
}

function lookIdOf(prop: Prop) {
  if (prop.kind === "gift-box") return prop.wrap ?? WRAPS[0]
  if (prop.kind === "plunger") return prop.ballKind ?? BALL_KINDS[0]
  if (prop.kind === "star") return prop.star?.kind ?? FIRST_STAR
  return String(prop.variant ?? PLANK_VARIANTS[0])
}

function countOf(pieces: number, props: number) {
  const parts = [
    pieces > 0 ? `${pieces} Piece${pieces === 1 ? "" : "s"}` : "",
    props > 0 ? `${props} Prop${props === 1 ? "" : "s"}` : "",
  ]
  return parts.filter(Boolean).join(", ")
}

function SpawnPanel({ spawn }: { spawn: Spawn }) {
  return (
    <TacticalPanel className={PANEL_STYLE}>
      <h2 className={TITLE_STYLE}>Spawn</h2>
      <TripleRow
        title="Position (m)"
        values={spawn.position}
        lockedAxis={null}
        onCommit={setSpawnPosition}
      />
      <PanelSection title="Facing (°)">
        <NumberField label="y" title="Spawn facing" value={spawn.yaw} onCommit={setSpawnYaw} />
      </PanelSection>
    </TacticalPanel>
  )
}

function createAndName() {
  nameGroup(createSelectionGroup())
}

type TripleRowProps = {
  title: string
  values: Vector3Tuple
  lockedAxis: Axis | null
  onCommit: (axis: Axis, value: number) => void
}

function TripleRow({ title, values, lockedAxis, onCommit }: TripleRowProps) {
  return (
    <PanelSection title={title}>
      <div className="grid grid-cols-3 gap-1">
        {AXES.map(({ axis, label }) => (
          <NumberField
            key={axis}
            label={label}
            title={`${title} ${label}`}
            value={values[axis]}
            disabled={axis === lockedAxis}
            onCommit={(value) => onCommit(axis, value)}
          />
        ))}
      </div>
    </PanelSection>
  )
}
