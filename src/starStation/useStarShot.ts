import { useFrame } from "@react-three/fiber"
import { useEffect, useRef } from "react"
import { MathUtils, type PerspectiveCamera, Vector3 } from "three"
import { followFacing, followPosition } from "@/camera/followCamera"
import { leaveStagedShot, type StagedPose, stagedShot, stageShot } from "@/camera/stagedShot"
import { readGamepad } from "@/input/gamepad"
import { holdControls } from "@/input/openPanel"
import { isCalm } from "@/options/settings"
import type { OrbitView } from "@/player/orbitView"
import { playerSpot } from "@/player/playerSpot"
import { chosenStar } from "@/stars/chosenStar"
import { starSpot } from "@/stars/starSpot"
import { useStarTuning } from "@/stars/useStarTuning"
import { stageSize } from "@/touch/stage"
import { behindStarWipe, cancelStarWipe } from "@/ui/starWipe"
import { starPanel, starPanelCover, starPanelTurn, useStarPanel } from "./starPanel"
import { useStarStationTuning } from "./useStarStationTuning"

const ROOM_RADIUS = 74

const CONTROLS_BACK_BELOW = 0.2

const starCenter = new Vector3()

const view: OrbitView = { yaw: 0, elevation: 0 }

const framing = { distance: 0, shoulder: 0 }

export function useStarShot() {
  const open = useStarPanel() !== null
  const tuning = useStarStationTuning()
  const { treeWidths } = useStarTuning()
  const latest = useRef({ tuning, treeWidths })
  const wiped = useRef(false)
  const leaving = useRef(false)

  useEffect(() => {
    latest.current = { tuning, treeWidths }
  }, [tuning, treeWidths])

  useEffect(() => {
    if (!open) return
    const { feet } = playerSpot
    const yaw = Math.atan2(feet.x, feet.z)
    const writePose = (pose: StagedPose, camera: PerspectiveCamera) =>
      frameStar(pose, camera, yaw, latest.current)
    wiped.current = isCalm() || Math.hypot(feet.x, feet.z) > ROOM_RADIUS
    leaving.current = false
    if (wiped.current) behindStarWipe(() => stageShot(writePose, 0))
    else stageShot(writePose, latest.current.tuning.travelTime)

    return () => {
      leaving.current = true
      holdControls(true)
      if (wiped.current) behindStarWipe(() => leaveStagedShot(0))
      else leaveStagedShot(latest.current.tuning.returnTime)
    }
  }, [open])

  useEffect(
    () => () => {
      cancelStarWipe()
      leaveStagedShot(0)
      holdControls(false)
    },
    [],
  )

  useFrame((_, delta) => {
    if (starPanel()) {
      starPanelTurn.angle += readGamepad().rightStick.x * tuning.turnRate * delta
      return
    }
    if (!leaving.current || stagedShot.goal > 0 || stagedShot.weight > CONTROLS_BACK_BELOW) return
    leaving.current = false
    holdControls(false)
  })
}

type Tuned = {
  tuning: ReturnType<typeof useStarStationTuning>
  treeWidths: ReturnType<typeof useStarTuning>["treeWidths"]
}

function frameStar(
  pose: StagedPose,
  camera: PerspectiveCamera,
  yaw: number,
  { tuning, treeWidths }: Tuned,
) {
  const { width, height } = stageSize()
  const covered = starPanelCover.pixels
  const roomBeside = Math.min((width - covered) / height, 1)
  const halfTangent = Math.tan(MathUtils.degToRad(tuning.shotFov) / 2)
  const filled = Math.max(roomBeside * tuning.fill, 0.05)
  framing.distance = treeWidths[chosenStar()] / (2 * halfTangent * filled)
  framing.shoulder = -(framing.distance * halfTangent * covered) / height
  view.yaw = yaw
  view.elevation = MathUtils.degToRad(tuning.elevation)
  starCenter.set(starSpot.x, starSpot.height, starSpot.z)
  followPosition(pose.position, starCenter, view, framing)
  followFacing(pose.turn, view)
  pose.fov = tuning.shotFov
}
