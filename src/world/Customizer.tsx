"use client"

import dynamic from "next/dynamic"
import { type RefObject, useEffect, useRef } from "react"
import { usePageTracking } from "@/analytics/usePageTracking"
import { CheckpointBanner } from "@/checkpoints/CheckpointBanner"
import { CheckpointButton } from "@/checkpoints/CheckpointButton"
import { useKeptCheckpoint } from "@/checkpoints/useKeptCheckpoint"
import { StarBanner } from "@/courseStars/StarBanner"
import { StarCount } from "@/courseStars/StarCount"
import { useRecalledStars } from "@/courseStars/useRecalledStars"
import type { Course } from "@/courses/course"
import { Curtain } from "@/gameFlow/Curtain"
import { prepareGame, showTitle, useGameScreen } from "@/gameFlow/gameFlow"
import { useFollowedInput, usePointing } from "@/input/useFollowedInput"
import { InteractPrompt } from "@/interact/InteractPrompt"
import { JukeboxButton } from "@/jukebox/JukeboxButton"
import { JukeboxMenu } from "@/jukebox/JukeboxMenu"
import { useJukebox } from "@/jukebox/useJukebox"
import type { SceneAsset } from "@/loading/downloads"
import { LoadingScreen } from "@/loading/LoadingScreen"
import { isCalm, useSettings } from "@/options/settings"
import { useAppliedSettings } from "@/options/useAppliedSettings"
import { PauseMenu } from "@/pause/PauseMenu"
import { TouchPauseButton } from "@/pause/TouchPauseButton"
import { usePauseButton } from "@/pause/usePauseButton"
import { BallPicker } from "@/plungerMachine/BallPicker"
import { Crosshair } from "@/throwing/Crosshair"
import { ThrowBar } from "@/throwing/ThrowBar"
import { TitleScreen } from "@/titleScreen/TitleScreen"
import { TouchControls } from "@/touch/TouchControls"
import { useForcedFullscreen } from "@/touch/useForcedFullscreen"
import { StarPanel } from "@/starStation/StarPanel"
import { StarWipe } from "@/ui/StarWipe"
import { useInterfaceSounds } from "@/ui/interfaceSounds"
import { WardrobePanel } from "@/wardrobe/WardrobePanel"

const World = dynamic(() => import("./World").then((loaded) => loaded.World), { ssr: false })

type CustomizerProps = { assets: readonly SceneAsset[]; course: Course | null }

export function Customizer({ assets, course }: CustomizerProps) {
  const stage = useRef<HTMLDivElement>(null)
  const pointing = usePointing()
  usePageTracking()
  useKeptCheckpoint(course)
  useAppliedSettings()
  useForcedFullscreen()
  useFollowedInput()
  useInterfaceSounds(stage)
  usePauseButton()
  useJukebox()
  useCalmStage(stage)
  useRecalledStars()
  const playing = useGameScreen() === "playing"
  useEffect(() => prepareGame(course), [course])

  return (
    <div ref={stage} className="stage" data-pointing={pointing}>
      <World />
      <InteractPrompt />
      <CheckpointBanner />
      <Crosshair />
      <ThrowBar />
      <TouchControls />
      <TouchPauseButton />
      <BallPicker />
      <WardrobePanel />
      <StarPanel />
      <JukeboxMenu />
      {playing && (
        <div className="stage-corner">
          <StarCount />
          <JukeboxButton />
        </div>
      )}
      {playing && <StarBanner />}
      <StarWipe />
      <TitleScreen />
      <PauseMenu />
      {playing && <CheckpointButton />}
      <Curtain />
      <LoadingScreen assets={assets} onArrive={showTitle} />
    </div>
  )
}

function useCalmStage(stage: RefObject<HTMLDivElement | null>) {
  const { calm } = useSettings()

  useEffect(() => {
    if (stage.current) stage.current.dataset.calm = `${isCalm()}`
  }, [stage, calm])
}
