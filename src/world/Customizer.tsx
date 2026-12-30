"use client"

import dynamic from "next/dynamic"
import { startPlayRecord } from "@/analytics/playRecord"
import { usePageTracking } from "@/analytics/usePageTracking"
import type { SavedCourse } from "@/courses/course"
import { CoursePicker } from "@/courses/CoursePicker"
import type { SceneAsset } from "@/loading/downloads"
import { InteractPrompt } from "@/interact/InteractPrompt"
import { LoadingScreen } from "@/loading/LoadingScreen"
import { Crosshair } from "@/throwing/Crosshair"
import { ThrowBar } from "@/throwing/ThrowBar"
import { BallPicker } from "@/plungerMachine/BallPicker"
import { WardrobePanel } from "@/wardrobe/WardrobePanel"
import { Menu } from "@/menu/Menu"
import { HomeScreenHint } from "@/touch/HomeScreenHint"
import { TouchControls } from "@/touch/TouchControls"
import { useForcedFullscreen } from "@/touch/useForcedFullscreen"

const World = dynamic(() => import("./World").then((loaded) => loaded.World), { ssr: false })

type CustomizerProps = {
  assets: readonly SceneAsset[]
  courses: readonly SavedCourse[]
}

export function Customizer({ assets, courses }: CustomizerProps) {
  useForcedFullscreen()
  usePageTracking()

  return (
    <div className="stage">
      <LoadingScreen assets={assets}>
        {(dismiss) => (
          <>
            <CoursePicker
              courses={courses}
              onStart={() => {
                startPlayRecord()
                dismiss()
              }}
            />
            <HomeScreenHint />
          </>
        )}
      </LoadingScreen>
      <Menu />
      <World />
      <InteractPrompt />
      <Crosshair />
      <ThrowBar />
      <TouchControls />
      <BallPicker />
      <WardrobePanel />
    </div>
  )
}
