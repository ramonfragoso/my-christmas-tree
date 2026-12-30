import { type FormEvent, useState } from "react"
import { type Course, slugFor } from "@/courses/course"
import { DEFAULT_SPAWN_FEET } from "@/player/playerSpawn"
import { currentDraft, openDraft } from "./courseDraft"
import { showStatus, useActiveSlug, useSavedCourses } from "./courseSaving"
import { holdPlayerAtSpawn } from "./editorMode"
import { viewFromBehind } from "./flyView"
import { TacticalButton } from "./TacticalButton"
import { PanelSection, TacticalPanel } from "./TacticalPanel"

const LOSE_CHANGES = "This Course has unsaved changes. Open another one and lose them?"

export function CourseChooser({ onChosen }: { onChosen: () => void }) {
  const courses = useSavedCourses()
  const activeSlug = useActiveSlug()
  const [name, setName] = useState("")
  const [problem, setProblem] = useState("")

  function open(slug: string, course: Course) {
    if (currentDraft()?.dirty && !window.confirm(LOSE_CHANGES)) return
    openDraft(slug, course)
    viewFromBehind(course.spawn.position, course.spawn.yaw)
    holdPlayerAtSpawn()
    showStatus("")
    onChosen()
  }

  function create(event: FormEvent) {
    event.preventDefault()
    const trimmed = name.trim()
    const slug = slugFor(trimmed)
    if (!slug) return setProblem("Give the Course a name with letters or digits")
    if (courses.some((saved) => saved.slug === slug)) {
      return setProblem(`public/courses/${slug}.json already exists`)
    }
    open(slug, emptyCourse(trimmed))
  }

  return (
    <div className="tactical w-full">
      <TacticalPanel className="flex flex-col gap-4 p-4">
        <h2 className="text-sm font-semibold tracking-[0.2em] text-[var(--tactical-amber)] uppercase">
          Course Editor
        </h2>
        {courses.length > 0 && (
          <PanelSection title="Edit a Course">
            {courses.map(({ slug, course }) => (
              <TacticalButton
                key={slug}
                className="w-full"
                active={slug === activeSlug}
                tone="go"
                shortcut={slug === activeSlug ? `active · ${slug}.json` : `${slug}.json`}
                onClick={() => open(slug, course)}
              >
                {course.name}
              </TacticalButton>
            ))}
          </PanelSection>
        )}
        <form onSubmit={create}>
          <PanelSection title="Or make a new one">
            <div className="flex gap-1">
              <input
                aria-label="New Course name"
                placeholder="Course name"
                className="tactical-input min-w-0 flex-1 px-1.5 py-1"
                value={name}
                onChange={(event) => {
                  setName(event.target.value)
                  setProblem("")
                }}
              />
              <TacticalButton type="submit">New Course</TacticalButton>
            </div>
            {problem && <p className="text-[var(--tactical-red)]">{problem}</p>}
          </PanelSection>
        </form>
      </TacticalPanel>
    </div>
  )
}

function emptyCourse(name: string): Course {
  return {
    name,
    spawn: { position: [...DEFAULT_SPAWN_FEET], yaw: 0 },
    pieces: [],
    props: [],
    labels: [],
    triggers: [],
  }
}
