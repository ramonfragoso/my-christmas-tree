import { useState } from "react"
import type { ActionKind, ConditionKind, Course, Trigger } from "@/courses/course"
import type { CourseDraft } from "./courseDraft"
import { selectionGroupsOf } from "./selectionGroups"
import { TacticalButton } from "./TacticalButton"
import { PanelSection, TacticalPanel } from "./TacticalPanel"
import {
  addTrigger,
  cancelEndPose,
  deleteTrigger,
  enterEndPose,
  finishEndPose,
  hasMove,
  membersOf,
  previewTopple,
  useEndPose,
} from "./triggerEditing"

const TARGETS_HIT = "Targets Hit"

const CONDITION_NAMES: Record<ConditionKind, string> = { "targets-hit": TARGETS_HIT }

const ACTION_NAMES: Record<ActionKind, string> = { topple: "Topple" }

const SELECT_STYLE = "tactical-input w-full min-w-0 px-1 py-0.5"

const NOTE_STYLE = "text-white/40"

const BROKEN_STYLE = "text-[var(--tactical-red)]"

const NO_GROUP = ""

export function TriggersPanel({ draft }: { draft: CourseDraft }) {
  const { course } = draft
  const endPose = useEndPose()

  if (endPose) {
    return (
      <TacticalPanel className="w-full">
        <PanelSection title="End Pose">
          <p className={NOTE_STYLE}>
            Turn and move the group with the Gizmo to where the Topple leaves it. The faint outline
            is where it starts, the dashed line the Hinge.
          </p>
          <div className="flex gap-1">
            <TacticalButton className="flex-1" tone="go" shortcut="Enter" onClick={finishEndPose}>
              Done
            </TacticalButton>
            <TacticalButton className="flex-1" shortcut="Esc" onClick={cancelEndPose}>
              Cancel
            </TacticalButton>
          </div>
        </PanelSection>
      </TacticalPanel>
    )
  }

  return (
    <TacticalPanel className="w-full">
      <PanelSection title={`Triggers · ${course.triggers.length}`}>
        <ul className="flex flex-col gap-2">
          {course.triggers.map((trigger, index) => (
            <TriggerRow key={index} trigger={trigger} index={index} course={course} />
          ))}
        </ul>
        <NewTrigger course={course} />
      </PanelSection>
    </TacticalPanel>
  )
}

type TriggerRowProps = { trigger: Trigger; index: number; course: Course }

function TriggerRow({ trigger, index, course }: TriggerRowProps) {
  const { when, then } = trigger
  const waitsOnNothing = !course.props.some(
    (prop) => prop.kind === "target" && prop.groups?.includes(when.group),
  )
  const movesNothing = membersOf(course, then.group).length === 0
  const posed = hasMove(then.move)

  return (
    <li className="flex flex-col gap-1">
      <p>
        <span className={waitsOnNothing ? BROKEN_STYLE : ""}>
          {CONDITION_NAMES[when.condition]}: {when.group}
        </span>
        {" → "}
        <span className={movesNothing ? BROKEN_STYLE : ""}>
          {ACTION_NAMES[then.action]}: {then.group}
        </span>
      </p>
      {waitsOnNothing && <p className={BROKEN_STYLE}>No Target is in {when.group}.</p>}
      {movesNothing && <p className={BROKEN_STYLE}>Nothing is in {then.group}.</p>}
      {!posed && !movesNothing && <p className={NOTE_STYLE}>Set its End Pose first.</p>}
      <div className="flex gap-1">
        <TacticalButton
          className="flex-1"
          disabled={movesNothing}
          onClick={() => enterEndPose(index)}
        >
          Edit End Pose
        </TacticalButton>
        <TacticalButton
          className="flex-1"
          disabled={!posed || movesNothing}
          onClick={() => previewTopple(index)}
        >
          Preview
        </TacticalButton>
        <TacticalButton
          tone="danger"
          title="Delete this Trigger"
          aria-label="Delete this Trigger"
          onClick={() => deleteTrigger(index)}
        >
          ×
        </TacticalButton>
      </div>
    </li>
  )
}

function NewTrigger({ course }: { course: Course }) {
  const names = selectionGroupsOf(course).map(({ name }) => name)
  const [whenGroup, setWhenGroup] = useState(NO_GROUP)
  const [thenGroup, setThenGroup] = useState(NO_GROUP)
  const ready = names.includes(whenGroup) && names.includes(thenGroup)

  if (names.length === 0) {
    return <p className={NOTE_STYLE}>Make Selection Groups to build a Trigger from.</p>
  }

  return (
    <div className="flex flex-col gap-1 border-t border-[var(--tactical-line)] pt-2">
      <label className="flex flex-col gap-0.5">
        <span className={NOTE_STYLE}>When · {CONDITION_NAMES["targets-hit"]} in</span>
        <GroupChoice names={names} chosen={whenGroup} onChoose={setWhenGroup} />
      </label>
      <label className="flex flex-col gap-0.5">
        <span className={NOTE_STYLE}>Then · {ACTION_NAMES.topple}</span>
        <GroupChoice names={names} chosen={thenGroup} onChoose={setThenGroup} />
      </label>
      <TacticalButton disabled={!ready} onClick={() => addTrigger(whenGroup, thenGroup)}>
        Add Trigger
      </TacticalButton>
    </div>
  )
}

type GroupChoiceProps = {
  names: readonly string[]
  chosen: string
  onChoose: (name: string) => void
}

function GroupChoice({ names, chosen, onChoose }: GroupChoiceProps) {
  return (
    <select
      className={SELECT_STYLE}
      value={chosen}
      onChange={(event) => onChoose(event.target.value)}
    >
      <option value={NO_GROUP}>Choose a group…</option>
      {names.map((name) => (
        <option key={name} value={name}>
          {name}
        </option>
      ))}
    </select>
  )
}
