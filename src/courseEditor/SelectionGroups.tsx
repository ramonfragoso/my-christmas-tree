import { type KeyboardEvent, useRef, useState } from "react"
import type { CourseDraft } from "./courseDraft"
import { nameGroup, useGroupBeingNamed } from "./groupNaming"
import {
  deleteSelectionGroup,
  isWholeSelection,
  renameSelectionGroup,
  selectGroup,
  type SelectionGroup,
  selectionGroupsOf,
  updateSelectionGroup,
} from "./selectionGroups"
import { TacticalButton } from "./TacticalButton"
import { PanelSection, TacticalPanel } from "./TacticalPanel"

const ICON_STYLE = "shrink-0 justify-center"

export function SelectionGroups({ draft }: { draft: CourseDraft }) {
  const groups = selectionGroupsOf(draft.course)
  const naming = useGroupBeingNamed()

  return (
    <TacticalPanel className="w-full">
      <PanelSection title={`Selection groups · ${groups.length}`}>
        {groups.length === 0 && (
          <p className="text-white/40">Select two or more Pieces or Props to create one.</p>
        )}
        <ul className="flex max-h-[40vh] flex-col gap-1 overflow-y-auto">
          {groups.map((group) => (
            <li key={group.name} className="flex gap-1">
              {naming === group.name ? (
                <GroupName name={group.name} />
              ) : (
                <GroupRow group={group} selection={draft.selection} />
              )}
            </li>
          ))}
        </ul>
      </PanelSection>
    </TacticalPanel>
  )
}

type GroupRowProps = { group: SelectionGroup; selection: CourseDraft["selection"] }

function GroupRow({ group, selection }: GroupRowProps) {
  const { name, members } = group
  const selected = isWholeSelection(group, selection)
  const nothingToSave = selected || selection === "spawn" || selection.length === 0

  return (
    <>
      <TacticalButton
        className="min-w-0 flex-1"
        title={`Select ${name}; double-click to rename`}
        shortcut={String(members.length)}
        active={selected}
        onClick={(event) => selectGroup(group, event.shiftKey)}
        onDoubleClick={() => nameGroup(name)}
      >
        {name}
      </TacticalButton>
      <TacticalButton
        className={ICON_STYLE}
        title={`Update ${name} to the Pieces and Props selected now`}
        aria-label={`Update ${name}`}
        disabled={nothingToSave}
        onClick={() => updateSelectionGroup(name)}
      >
        Update
      </TacticalButton>
      <TacticalButton
        className={ICON_STYLE}
        tone="danger"
        title={`Delete ${name}, keeping its Pieces and Props`}
        aria-label={`Delete ${name}`}
        onClick={() => deleteSelectionGroup(name)}
      >
        ×
      </TacticalButton>
    </>
  )
}

function GroupName({ name }: { name: string }) {
  const [typed, setTyped] = useState(name)
  const [taken, setTaken] = useState(false)
  const cancelled = useRef(false)

  function finish() {
    const wanted = typed.trim()
    if (cancelled.current || !wanted || wanted === name || renameSelectionGroup(name, wanted)) {
      nameGroup(null)
    } else {
      setTaken(true)
    }
  }

  function handleKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") finish()
    if (event.key !== "Escape") return
    cancelled.current = true
    nameGroup(null)
  }

  return (
    <div className="min-w-0 flex-1">
      <input
        autoFocus
        aria-label="Selection Group name"
        className="tactical-input w-full px-1.5 py-1"
        value={typed}
        onFocus={(event) => event.currentTarget.select()}
        onChange={(event) => {
          setTyped(event.target.value)
          setTaken(false)
        }}
        onBlur={finish}
        onKeyDown={handleKey}
      />
      {taken && <p className="text-[var(--tactical-red)]">Another group has that name.</p>}
    </div>
  )
}
