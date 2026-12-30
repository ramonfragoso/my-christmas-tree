"use client"

import dynamic from "next/dynamic"
import { useState } from "react"
import { CheckpointBanner } from "@/checkpoints/CheckpointBanner"
import type { SavedCourse } from "@/courses/course"
import { InteractPrompt } from "@/interact/InteractPrompt"
import type { SceneAsset } from "@/loading/downloads"
import { BallPicker } from "@/plungerMachine/BallPicker"
import { WardrobePanel } from "@/wardrobe/WardrobePanel"
import { Crosshair } from "@/throwing/Crosshair"
import { ThrowBar } from "@/throwing/ThrowBar"
import { StarBanner } from "@/courseStars/StarBanner"
import { StarCount } from "@/courseStars/StarCount"
import { StarPanel } from "@/starStation/StarPanel"
import { StarWipe } from "@/ui/StarWipe"
import { StarsNote } from "./StarsNote"
import { AddPicker } from "./AddPicker"
import { CourseChooser } from "./CourseChooser"
import { EditorLoadingScreen } from "./EditorLoadingScreen"
import { EditorCrosshair } from "./EditorCrosshair"
import { ItemSettings } from "./ItemSettings"
import { useCourseDraft } from "./courseDraft"
import { useEditorMode } from "./editorMode"
import { MarqueeBox } from "./MarqueeBox"
import { SelectionGroups } from "./SelectionGroups"
import { SelectionPanel } from "./SelectionPanel"
import { ShortcutList } from "./ShortcutList"
import "./tactical.css"
import { ToolStrip } from "./ToolStrip"
import { TopBar } from "./TopBar"
import { TriggersPanel } from "./TriggersPanel"
import { ViewAxes } from "./ViewAxes"
import { useCourseEditor } from "./useCourseEditor"
import { useShortcutList } from "./useShortcutList"

const World = dynamic(() => import("./EditorWorld").then(editorWorldOf), { ssr: false })

type CourseEditorProps = {
  assets: readonly SceneAsset[]
  courses: readonly SavedCourse[]
  activeSlug: string | null
}

export function CourseEditor({ assets, courses, activeSlug }: CourseEditorProps) {
  useCourseEditor(courses, activeSlug)
  const draft = useCourseDraft()
  const playing = useEditorMode() === "play"
  const [opened, setOpened] = useState(false)
  const [choosing, setChoosing] = useState(false)
  const shortcuts = useShortcutList(playing)

  return (
    <div className="h-screen w-full">
      {!opened && (
        <EditorLoadingScreen assets={assets}>
          <CourseChooser onChosen={() => setOpened(true)} />
        </EditorLoadingScreen>
      )}
      <World />
      {draft && (
        <div className="tactical pointer-events-none fixed top-0 bottom-0 left-0 z-40 flex max-w-[calc(100vw-632px)] min-w-96 flex-col items-start gap-2 p-2">
          <TopBar draft={draft} onOpenChooser={() => setChoosing(true)} />
          {!playing && (
            <div className="flex items-start gap-2">
              <ToolStrip draft={draft} />
              <SelectionPanel draft={draft} />
            </div>
          )}
          <div className="pointer-events-auto mt-auto min-h-8 overflow-y-auto">
            <ShortcutList shortcuts={shortcuts} />
          </div>
        </div>
      )}
      {draft && !playing && (
        <div className="tactical pointer-events-none fixed top-0 right-[380px] z-40 flex w-60 flex-col items-end gap-2 p-2">
          <ViewAxes />
          <SelectionGroups draft={draft} />
          <TriggersPanel draft={draft} />
          <StarsNote course={draft.course} />
        </div>
      )}
      <MarqueeBox />
      {draft && !playing && <AddPicker />}
      {draft && !playing && <EditorCrosshair />}
      {draft && !playing && <ItemSettings />}
      {playing && (
        <>
          <InteractPrompt />
          <CheckpointBanner />
          <Crosshair />
          <ThrowBar />
          <BallPicker />
          <WardrobePanel />
          <StarPanel />
          <StarCount besideTools />
          <StarBanner />
          <StarWipe />
        </>
      )}
      {choosing && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80">
          <div className="w-full max-w-md px-8">
            <CourseChooser onChosen={() => setChoosing(false)} />
            <button
              className="tactical mt-3 w-full text-center underline"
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
