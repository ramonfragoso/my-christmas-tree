import type { Vector3Tuple } from "three"
import type { Piece, PieceShape, Spawn } from "@/courses/course"
import type { CourseDraft } from "./courseDraft"
import { NumberField } from "./NumberField"
import {
  type Axis,
  type PieceField,
  setPieceValue,
  setSpawnPosition,
  setSpawnYaw,
} from "./pieceEditing"

const AXES: { axis: Axis; label: string }[] = [
  { axis: 0, label: "x" },
  { axis: 1, label: "y" },
  { axis: 2, label: "z" },
]

const FIELDS: { field: PieceField; title: string }[] = [
  { field: "position", title: "Position (m)" },
  { field: "rotation", title: "Rotation (°)" },
  { field: "size", title: "Size (m)" },
]

const SHAPE_NAMES: Record<PieceShape, string> = {
  box: "Box",
  ramp: "Ramp",
  cylinder: "Cylinder",
}

const PANEL_STYLE =
  "pointer-events-auto w-80 rounded-lg border-2 border-green-800 bg-black/75 p-3 text-white shadow-xl"

export function SelectionPanel({ draft }: { draft: CourseDraft }) {
  const { selection, course } = draft
  if (selection === null) return null
  if (selection === "spawn") return <SpawnPanel spawn={course.spawn} />
  const piece = course.pieces[selection]
  if (!piece) return null
  return <PiecePanel piece={piece} index={selection} />
}

function PiecePanel({ piece, index }: { piece: Piece; index: number }) {
  return (
    <div className={PANEL_STYLE}>
      <h3 className="mb-2 font-bold">
        {SHAPE_NAMES[piece.shape]} {index + 1}
      </h3>
      {FIELDS.map(({ field, title }) => (
        <TripleRow
          key={field}
          title={title}
          values={piece[field]}
          lockedAxis={field === "size" && piece.shape === "cylinder" ? 2 : null}
          onCommit={(axis, value) => setPieceValue(index, field, axis, value)}
        />
      ))}
      {piece.shape === "cylinder" && (
        <p className="text-xs text-white/50">A Cylinder&apos;s depth follows its width.</p>
      )}
    </div>
  )
}

function SpawnPanel({ spawn }: { spawn: Spawn }) {
  return (
    <div className={PANEL_STYLE}>
      <h3 className="mb-2 font-bold">Spawn</h3>
      <TripleRow
        title="Position (m)"
        values={spawn.position}
        lockedAxis={null}
        onCommit={setSpawnPosition}
      />
      <p className="mb-1 text-xs text-white/70">Facing (°)</p>
      <NumberField label="y" title="Spawn facing" value={spawn.yaw} onCommit={setSpawnYaw} />
    </div>
  )
}

type TripleRowProps = {
  title: string
  values: Vector3Tuple
  lockedAxis: Axis | null
  onCommit: (axis: Axis, value: number) => void
}

function TripleRow({ title, values, lockedAxis, onCommit }: TripleRowProps) {
  return (
    <div className="mb-2">
      <p className="mb-1 text-xs text-white/70">{title}</p>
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
    </div>
  )
}
