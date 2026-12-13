"use client"

import dynamic from "next/dynamic"
import { useEffect } from "react"
import { playCourse } from "@/courses/chosenCourse"
import type { Course, Spawn } from "@/courses/course"
import { CoursePicker } from "@/courses/CoursePicker"
import { InteractPrompt } from "@/interact/InteractPrompt"
import type { SceneAsset } from "@/loading/downloads"
import { LoadingScreen } from "@/loading/LoadingScreen"
import { Menu } from "@/menu/Menu"
import { DEFAULT_SPAWN_FEET } from "@/player/playerSpawn"
import { Crosshair } from "@/throwing/Crosshair"
import { ThrowBar } from "@/throwing/ThrowBar"

const loadPreviewWorld = () => import("./PreviewWorld").then((loaded) => loaded.PreviewWorld)

const PreviewWorld = dynamic(loadPreviewWorld, { ssr: false })

const FLOOR_SPAWN: Spawn = { position: DEFAULT_SPAWN_FEET, yaw: 0 }

type GamePreviewProps = {
  assets: readonly SceneAsset[]
  course: Course
}

export function GamePreview({ assets, course }: GamePreviewProps) {
  useEffect(() => playCourse({ ...course, spawn: FLOOR_SPAWN }), [course])

  return (
    <div className="h-screen w-full">
      <LoadingScreen assets={assets}>
        {(dismiss) => <CoursePicker courses={[]} onStart={dismiss} />}
      </LoadingScreen>
      <Menu />
      <PreviewWorld />
      <InteractPrompt />
      <Crosshair />
      <ThrowBar />
    </div>
  )
}
