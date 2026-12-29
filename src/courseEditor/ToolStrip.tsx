import { openAddPicker } from "./addPicker"
import type { CourseDraft } from "./courseDraft"
import {
  type GizmoMode,
  type Pivot,
  setGizmoMode,
  setPivot,
  toggleGridSnap,
  toggleProximitySnap,
  useGizmoMode,
  useGridSnap,
  usePivot,
  useProximitySnap,
} from "./editorMode"
import { deleteSelected, duplicateSelected } from "./pieceEditing"
import { TacticalButton } from "./TacticalButton"
import { PanelSection, TacticalPanel } from "./TacticalPanel"

const GIZMO_MODES: { mode: GizmoMode; label: string; shortcut: string }[] = [
  { mode: "translate", label: "Move", shortcut: "W" },
  { mode: "rotate", label: "Turn", shortcut: "E" },
  { mode: "scale", label: "Size", shortcut: "R" },
]

const PIVOTS: { pivot: Pivot; label: string; title: string }[] = [
  { pivot: "center", label: "Box center", title: "Around the center of the bounding box" },
  { pivot: "individual", label: "Own origin", title: "Each one around its own origin" },
]

export function ToolStrip({ draft: { selection } }: { draft: CourseDraft }) {
  const gizmoMode = useGizmoMode()
  const pivot = usePivot()
  const nearby = useProximitySnap()
  const grid = useGridSnap()
  const chosen = selection === "spawn" ? 0 : selection.length

  return (
    <TacticalPanel className="flex w-44 flex-col gap-3">
      <PanelSection title="Add">
        <TacticalButton shortcut="Shift+A" onClick={openAddPicker}>
          Add…
        </TacticalButton>
      </PanelSection>
      <PanelSection title="Transform">
        {GIZMO_MODES.map(({ mode, label, shortcut }) => (
          <TacticalButton
            key={mode}
            shortcut={shortcut}
            active={gizmoMode === mode}
            onClick={() => setGizmoMode(mode)}
          >
            {label}
          </TacticalButton>
        ))}
        <TacticalButton
          shortcut="G"
          title="Move, Turn and Size in grid steps (Leva Course Editor sets the steps); numbers typed in the panel never snap"
          active={grid}
          onClick={toggleGridSnap}
        >
          Grid snap
        </TacticalButton>
        <TacticalButton
          shortcut="N"
          title="Snap a Moved side flush against a nearby parallel side"
          active={nearby}
          onClick={toggleProximitySnap}
        >
          Proximity snap
        </TacticalButton>
      </PanelSection>
      <PanelSection title="Pivot">
        {PIVOTS.map(({ pivot: choice, label, title }) => (
          <TacticalButton
            key={choice}
            title={title}
            active={pivot === choice}
            disabled={chosen < 2}
            onClick={() => setPivot(choice)}
          >
            {label}
          </TacticalButton>
        ))}
      </PanelSection>
      <PanelSection title="Edit">
        <TacticalButton shortcut="Ctrl+D" disabled={chosen === 0} onClick={duplicateSelected}>
          Duplicate
        </TacticalButton>
        <TacticalButton
          tone="danger"
          shortcut="Del"
          disabled={chosen === 0}
          onClick={deleteSelected}
        >
          Delete
        </TacticalButton>
      </PanelSection>
    </TacticalPanel>
  )
}
