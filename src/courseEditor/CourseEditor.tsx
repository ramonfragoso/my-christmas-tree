"use client"

import dynamic from "next/dynamic"
import { useState } from "react"
import type { SavedCourse } from "@/courses/course"
import type { SceneAsset } from "@/loading/downloads"
import { LoadingScreen } from "@/loading/LoadingScreen"
import { CourseChooser } from "./CourseChooser"
import { useCourseDraft } from "./courseDraft"
import { EDIT_SHORTCUTS, PLAY_SHORTCUTS } from "./editorShortcuts"
import { useEditorMode } from "./editorMode"
import { SelectionPanel } from "./SelectionPanel"
import { ShortcutList } from "./ShortcutList"
import { Toolbar } from "./Toolbar"
import { ViewAxes } from "./ViewAxes"
import { useCourseEditor } from "./useCourseEditor"

const World = dynamic(() => import("./EditorWorld").then(editorWorldOf), { ssr: false })

type CourseEditorProps = {
  assets: readonly SceneAsset[]
  courses: readonly SavedCourse[]
}

export function CourseEditor({ assets, courses }: CourseEditorProps) {
  useCourseEditor(courses)
  const draft = useCourseDraft()
  const playing = useEditorMode() === "play"
  const [choosing, setChoosing] = useState(false)

  return (
    <div className="h-screen w-full">
      <LoadingScreen assets={assets}>
        {(dismiss) => <CourseChooser onChosen={dismiss} />}
      </LoadingScreen>
      <World />
      {draft && (
        <div className="pointer-events-none fixed top-0 left-0 z-40 flex max-w-[calc(100vw-520px)] flex-col items-start gap-2 p-2">
          <Toolbar draft={draft} onOpenChooser={() => setChoosing(true)} />
          {!playing && <SelectionPanel draft={draft} />}
          <ShortcutList shortcuts={playing ? PLAY_SHORTCUTS : EDIT_SHORTCUTS} />
        </div>
      )}
      {draft && !playing && (
        <div className="pointer-events-none fixed top-0 right-[380px] z-40 p-2">
          <ViewAxes />
        </div>
      )}
      {choosing && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80">
          <div className="w-full max-w-md px-8">
            <CourseChooser onChosen={() => setChoosing(false)} />
            <button
              className="mt-4 w-full text-center text-sm text-white/70 underline"
              onClick={() => setChoosing(false)}
            >
              Keep editing {draft?.course.name}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function editorWorldOf(file: typeof import("./EditorWorld")) {
  return file.EditorWorld
}
