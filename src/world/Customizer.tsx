"use client"

import dynamic from "next/dynamic"
import type { SavedCourse } from "@/courses/course"
import { CoursePicker } from "@/courses/CoursePicker"
import type { SceneAsset } from "@/loading/downloads"
import { InteractPrompt } from "@/interact/InteractPrompt"
import { LoadingScreen } from "@/loading/LoadingScreen"
import { Crosshair } from "@/throwing/Crosshair"
import { ThrowBar } from "@/throwing/ThrowBar"
import { Menu } from "@/menu/Menu"

const World = dynamic(() => import("./World").then((loaded) => loaded.World), { ssr: false })

type CustomizerProps = {
  assets: readonly SceneAsset[]
  courses: readonly SavedCourse[]
}

export function Customizer({ assets, courses }: CustomizerProps) {
  return (
    <div className="h-screen w-full">
      <LoadingScreen assets={assets}>
        {(dismiss) => <CoursePicker courses={courses} onStart={dismiss} />}
      </LoadingScreen>
      <Menu />
      <World />
      <InteractPrompt />
      <Crosshair />
      <ThrowBar />
    </div>
  )
}
