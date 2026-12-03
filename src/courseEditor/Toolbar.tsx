import { useState } from "react"
import { Button } from "@/menu/Button"
import { canRedo, canUndo, type CourseDraft, redo, undo } from "./courseDraft"
import { saveDraft, useSaveStatus } from "./courseSaving"
import {
  enterPlay,
  type GizmoMode,
  setGizmoMode,
  togglePlay,
  useEditorMode,
  useGizmoMode,
} from "./editorMode"
import { addPiece, deleteSelected, duplicateSelected, renameCourse } from "./pieceEditing"

const GIZMO_BUTTONS: { mode: GizmoMode; label: string }[] = [
  { mode: "translate", label: "Move" },
  { mode: "rotate", label: "Turn" },
  { mode: "scale", label: "Size" },
]

const GROUP_STYLE = "flex flex-wrap items-center gap-1.5"

const NAME_STYLE =
  "w-44 rounded border-2 border-green-800 bg-black/60 px-2 py-1 text-sm font-bold text-white outline-none focus:border-green-500"

type ToolbarProps = { draft: CourseDraft; onOpenChooser: () => void }

export function Toolbar({ draft, onOpenChooser }: ToolbarProps) {
  const playing = useEditorMode() === "play"
  const gizmoMode = useGizmoMode()
  const status = useSaveStatus()
  const hasPiece = typeof draft.selection === "number"

  return (
    <div className="pointer-events-auto flex flex-wrap items-center gap-3 rounded-lg bg-black/75 p-2 shadow-xl">
      <div className={GROUP_STYLE}>
        <CourseName key={draft.course.name} name={draft.course.name} disabled={playing} />
        <span className="text-xs text-white/50">{draft.slug}.json</span>
        {draft.dirty && <span className="text-xs text-red-300">unsaved</span>}
      </div>
      {!playing && (
        <>
          <div className={GROUP_STYLE}>
            <Button size="sm" onClick={() => addPiece("box")}>
              Add Box
            </Button>
            <Button size="sm" onClick={() => addPiece("ramp")}>
              Add Ramp
            </Button>
            <Button size="sm" onClick={() => addPiece("cylinder")}>
              Add Cylinder
            </Button>
            <Button size="sm" onClick={duplicateSelected} disabled={!hasPiece}>
              Duplicate
            </Button>
            <Button size="sm" variant="danger" onClick={deleteSelected} disabled={!hasPiece}>
              Delete
            </Button>
          </div>
          <div className={GROUP_STYLE}>
            {GIZMO_BUTTONS.map(({ mode, label }) => (
              <Button
                key={mode}
                size="sm"
                variant={gizmoMode === mode ? "secondary" : "primary"}
                onClick={() => setGizmoMode(mode)}
              >
                {label}
              </Button>
            ))}
          </div>
          <div className={GROUP_STYLE}>
            <Button size="sm" onClick={undo} disabled={!canUndo()}>
              Undo
            </Button>
            <Button size="sm" onClick={redo} disabled={!canRedo()}>
              Redo
            </Button>
            <Button size="sm" variant="secondary" onClick={() => void saveDraft()}>
              Save
            </Button>
            <Button size="sm" onClick={onOpenChooser}>
              Courses
            </Button>
          </div>
        </>
      )}
      <div className={GROUP_STYLE}>
        <Button size="sm" variant="secondary" onClick={togglePlay}>
          {playing ? "Edit" : "Play"}
        </Button>
        {!playing && (
          <Button size="sm" variant="secondary" onClick={() => enterPlay(true)}>
            Play from Camera
          </Button>
        )}
      </div>
      {status && <span className="text-xs text-white/70">{status}</span>}
    </div>
  )
}

function CourseName({ name, disabled }: { name: string; disabled: boolean }) {
  const [typed, setTyped] = useState(name)

  return (
    <input
      aria-label="Course name"
      className={NAME_STYLE}
      value={typed}
      disabled={disabled}
      onChange={(event) => setTyped(event.target.value)}
      onBlur={() => (typed.trim() ? renameCourse(typed.trim()) : setTyped(name))}
      onKeyDown={(event) => {
        if (event.key === "Enter") event.currentTarget.blur()
      }}
    />
  )
}
