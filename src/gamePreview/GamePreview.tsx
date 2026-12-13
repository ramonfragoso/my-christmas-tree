"use client"

import dynamic from "next/dynamic"
import { useEffect } from "react"
import { playCourse } from "@/courses/chosenCourse"
import type { Course, Spawn } from "@/courses/course"
import { InteractPrompt } from "@/interact/InteractPrompt"
import type { SceneAsset } from "@/loading/downloads"
import { LoadingScreen } from "@/loading/LoadingScreen"
import { DEFAULT_SPAWN_FEET } from "@/player/playerSpawn"
import { Crosshair } from "@/throwing/Crosshair"
import { ThrowBar } from "@/throwing/ThrowBar"
import { ReleasePlayer } from "./ReleasePlayer"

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
        {(dismiss) => <ReleasePlayer onRelease={dismiss} />}
      </LoadingScreen>
      <PreviewWorld />
      <InteractPrompt />
      <Crosshair />
      <ThrowBar />
    </div>
  )
}
