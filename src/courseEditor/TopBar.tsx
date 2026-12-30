import { useState } from "react"
import { DEFAULT_FALL_LIMIT } from "@/player/playerSpawn"
import { canRedo, canUndo, type CourseDraft, redo, undo } from "./courseDraft"
import { makeActive, saveDraft, useActiveSlug, useSaveStatus } from "./courseSaving"
import { enterPlay, togglePlay, useEditorMode } from "./editorMode"
import { NumberField } from "./NumberField"
import { renameCourse, setFallLimit } from "./pieceEditing"
import { TacticalButton } from "./TacticalButton"
import { PanelSection, TacticalPanel } from "./TacticalPanel"

type TopBarProps = { draft: CourseDraft; onOpenChooser: () => void }

export function TopBar({ draft, onOpenChooser }: TopBarProps) {
  const playing = useEditorMode() === "play"
  const status = useSaveStatus()
  const active = useActiveSlug() === draft.slug

  return (
    <TacticalPanel className="flex flex-wrap items-end gap-x-5 gap-y-2">
      <PanelSection title="Course" row>
        <CourseName key={draft.course.name} name={draft.course.name} disabled={playing} />
        <span className="text-white/40">{draft.slug}.json</span>
        {!playing && (
          <>
            <TacticalButton shortcut="Ctrl+S" onClick={() => void saveDraft()}>
              Save
            </TacticalButton>
            <TacticalButton onClick={onOpenChooser}>Courses</TacticalButton>
            <TacticalButton
              tone="go"
              active={active}
              aria-pressed={active}
              title="The one Course the game's Play button starts"
              onClick={() => void makeActive(draft.slug)}
            >
              {active ? "Active" : "Make active"}
            </TacticalButton>
          </>
        )}
      </PanelSection>
      <PanelSection title="Fall limit (m below Floor)" row>
        <div className="w-24">
          <NumberField
            label="m"
            title="Fall limit"
            value={draft.course.fallLimit ?? DEFAULT_FALL_LIMIT}
            disabled={playing}
            onCommit={setFallLimit}
          />
        </div>
      </PanelSection>
      {!playing && (
        <PanelSection title="History" row>
          <TacticalButton shortcut="Ctrl+Z" onClick={undo} disabled={!canUndo()}>
            Undo
          </TacticalButton>
          <TacticalButton shortcut="Ctrl+Y" onClick={redo} disabled={!canRedo()}>
            Redo
          </TacticalButton>
        </PanelSection>
      )}
      <PanelSection title="Run" row>
        <TacticalButton tone="go" shortcut="P" onClick={togglePlay}>
          {playing ? "Edit" : "Play"}
        </TacticalButton>
        {!playing && (
          <TacticalButton tone="go" shortcut="Shift+P" onClick={() => enterPlay(true)}>
            From camera
          </TacticalButton>
        )}
      </PanelSection>
      {(draft.dirty || status) && (
        <PanelSection title="Status" row>
          {draft.dirty && (
            <span className="py-1 text-[var(--tactical-red)] uppercase">Unsaved</span>
          )}
          {status && (
            <span key={status} className="tactical-log py-1">
              {status}
            </span>
          )}
        </PanelSection>
      )}
    </TacticalPanel>
  )
}

function CourseName({ name, disabled }: { name: string; disabled: boolean }) {
  const [typed, setTyped] = useState(name)

  return (
    <input
      aria-label="Course name"
      className="tactical-input w-36 px-1.5 py-1"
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
