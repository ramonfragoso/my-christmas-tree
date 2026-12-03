import { type FormEvent, useState } from "react"
import { type Course, slugFor } from "@/courses/course"
import { DEFAULT_SPAWN_FEET } from "@/player/playerSpawn"
import { Button } from "@/menu/Button"
import { currentDraft, openDraft } from "./courseDraft"
import { showStatus, useSavedCourses } from "./courseSaving"
import { holdPlayerAtSpawn } from "./editorMode"
import { viewFromBehind } from "./flyView"

const LOSE_CHANGES = "This Course has unsaved changes. Open another one and lose them?"

const NAME_STYLE =
  "min-w-0 flex-1 rounded border-2 border-green-800 bg-black/60 px-2 py-1.5 text-white outline-none focus:border-green-500"

export function CourseChooser({ onChosen }: { onChosen: () => void }) {
  const courses = useSavedCourses()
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
    <div className="flex w-full flex-col gap-5">
      <h2 className="text-center text-3xl font-bold text-white">Course Editor</h2>
      {courses.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-white/80">Edit a Course</p>
          {courses.map(({ slug, course }) => (
            <Button key={slug} variant="secondary" onClick={() => open(slug, course)}>
              {course.name}
              <span className="ml-2 text-sm font-normal opacity-70">{slug}.json</span>
            </Button>
          ))}
        </div>
      )}
      <form className="flex flex-col gap-2" onSubmit={create}>
        <p className="text-white/80">Or make a new one</p>
        <div className="flex gap-2">
          <input
            aria-label="New Course name"
            placeholder="Course name"
            className={NAME_STYLE}
            value={name}
            onChange={(event) => {
              setName(event.target.value)
              setProblem("")
            }}
          />
          <Button type="submit">New Course</Button>
        </div>
        {problem && <p className="text-sm text-red-300">{problem}</p>}
      </form>
    </div>
  )
}

function emptyCourse(name: string): Course {
  return {
    name,
    spawn: { position: [...DEFAULT_SPAWN_FEET], yaw: 0 },
    pieces: [],
    labels: [],
  }
}
