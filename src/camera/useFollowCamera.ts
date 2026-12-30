import { useFrame, useThree } from "@react-three/fiber"
import { useRapier } from "@react-three/rapier"
import { type RefObject, useEffect, useMemo, useRef } from "react"
import { MathUtils, type Object3D, type PerspectiveCamera, Vector3 } from "three"
import { advanceEntryShot, entryShot } from "@/entrance/entryShot"
import { useEntryShotTuning } from "@/entrance/useEntryShotTuning"
import { setNearFade, showPlayer } from "@/nearFade/nearFade"
import { playerShownFrom } from "@/nearFade/playerFade"
import { useNearFadeTuning } from "@/nearFade/useNearFadeTuning"
import type { OrbitView } from "@/player/orbitView"
import { isPlayerFrozen, playerSpawn } from "@/player/playerSpawn"
import { PLAYER_HEIGHT, playerSpot } from "@/player/playerSpot"
import { useWalkTuning } from "@/player/useWalkTuning"
import { aimState } from "@/throwing/aimState"
import { useAimTuning } from "@/throwing/useAimTuning"
import { useWardrobeTuning } from "@/wardrobe/useWardrobeTuning"
import { advanceWardrobeShot, wardrobeShot } from "@/wardrobe/wardrobeShot"
import { advanceCatchShot, catchShot, swungBeside, tiltTowardStar } from "@/courseStars/catchShot"
import { useStarCatchTuning } from "@/courseStars/useStarCatchTuning"
import { addCameraShake } from "./cameraShake"
import { createCameraSweep, keepCameraClear, passThroughWalls } from "./cameraSweep"
import { boomAbove, followFacing, followPosition, type Framing } from "./followCamera"
import { dampFollow, type FollowDamping, keepUp, type PlayerFooting } from "./followDamping"
import { blendStagedShot } from "./stagedShot"
import { useFollowCameraTuning } from "./useFollowCameraTuning"

const ALL_OF_THE_PLAYER = 1

export function useFollowCamera(lookTarget: RefObject<Object3D>, view: RefObject<OrbitView>) {
  const camera = useThree((state) => state.camera) as PerspectiveCamera
  const { world, rapier } = useRapier()
  const tuning = useFollowCameraTuning()
  const { distance, shoulder, fov, lookHeight, collisionRadius } = tuning
  const aim = useAimTuning()
  const entryTuning = useEntryShotTuning()
  const wardrobe = useWardrobeTuning()
  const starCatch = useStarCatchTuning()
  const { maxWalkSpeed } = useWalkTuning()
  const nearFade = useNearFadeTuning()
  const running = useRef(0)
  const followed = useMemo(() => new Vector3(), [])
  const shotPivot = useMemo(() => new Vector3(), [])
  const pivot = useMemo(() => new Vector3(), [])
  const live = useMemo(() => new Vector3(), [])
  const feet = useMemo(() => new Vector3(), [])
  const head = useMemo(() => new Vector3(), [])
  const framing = useMemo<Framing>(() => ({ distance: 0, shoulder: 0 }), [])
  const footing = useMemo<PlayerFooting>(() => ({ onSomething: true, restingLookHeight: 0 }), [])
  const sweep = useMemo(() => createCameraSweep(rapier, collisionRadius), [rapier, collisionRadius])
  const limits = useMemo(() => ({ nearest: 0, clearance: 0 }), [])
  const damping = useMemo<FollowDamping>(
    () => ({ horizontalTime: 0, verticalTime: 0, verticalMargin: 0 }),
    [],
  )

  useEffect(() => {
    setNearFade(nearFade.fadeStart, nearFade.fadeEnd)
  }, [nearFade])

  useFrame((_, delta) => {
    if (isPlayerFrozen()) {
      showPlayer(ALL_OF_THE_PLAYER)
      return
    }
    lookTarget.current.getWorldPosition(live)
    feet.copy(live).y -= lookHeight
    head.copy(feet).y += PLAYER_HEIGHT - collisionRadius
    const shotRise = tuning.shotLookHeight - lookHeight
    shotPivot.copy(followed).y += shotRise
    const shot = advanceEntryShot(
      view.current,
      shotPivot,
      entryTuning,
      playerSpawn.elevation,
      delta,
    )
    const dressing = advanceWardrobeShot(view.current, wardrobe, delta)
    const blend = Math.max(MathUtils.smoothstep(aimState.blend, 0, 1), shot)
    footing.onSomething = playerSpot.grounded || playerSpot.hanging
    footing.restingLookHeight = playerSpot.groundHeight + lookHeight
    damping.horizontalTime = tuning.horizontalFollowTime * (1 - blend)
    damping.verticalTime = tuning.verticalFollowTime
    damping.verticalMargin = tuning.verticalMargin
    dampFollow(followed, live, footing, damping, delta)
    shotPivot.copy(followed).y += shotRise
    pivot.lerpVectors(followed, shotPivot, Math.max(blend, dressing))
    const catching = advanceCatchShot(starCatch, delta)
    const shownView = swungBeside(view.current, starCatch.shotSide, catching)
    if (catching > 0) pivot.lerp(catchShot.pivotBeside(pivot), catching)
    const speed = Math.hypot(playerSpot.velocity.x, playerSpot.velocity.z)
    const pace = MathUtils.smoothstep(speed, 0, maxWalkSpeed)
    running.current += (pace - running.current) * keepUp(tuning.runTime, delta)
    const charge = aimState.zoom
    const aimedDistance = MathUtils.lerp(aim.aimDistance, aim.chargedDistance, charge)
    const aimedFov = MathUtils.lerp(aim.aimFov, aim.chargedFov, charge)
    const followDistance = distance + tuning.runDistance * running.current
    const followFov = fov + tuning.runFov * running.current
    limits.nearest = tuning.nearestDistance
    limits.clearance = pivot.y - Math.min(playerSpot.groundHeight, feet.y) - collisionRadius
    framing.distance = boomAbove(
      MathUtils.lerp(followDistance, aimedDistance, blend),
      shownView.elevation,
      limits,
    )
    framing.shoulder = MathUtils.lerp(shoulder, aim.aimShoulder, blend)
    framing.distance = MathUtils.lerp(framing.distance, wardrobeShot.framing.distance, dressing)
    framing.shoulder = MathUtils.lerp(framing.shoulder, wardrobeShot.framing.shoulder, dressing)
    framing.distance = MathUtils.lerp(framing.distance, starCatch.shotDistance, catching)
    framing.shoulder = MathUtils.lerp(framing.shoulder, 0, catching)
    const framedFov = MathUtils.lerp(followFov, aimedFov, blend)
    const shotFov = MathUtils.lerp(framedFov, entryTuning.shotFov, shot)
    const currentFov = MathUtils.lerp(shotFov, wardrobe.shotFov, dressing)
    followPosition(camera.position, pivot, shownView, framing)
    camera.position.y += wardrobeShot.framing.lift * dressing
    passThroughWalls(sweep, head, speed, world, delta)
    if (entryShot.running && !entryShot.returning) sweep.reach = Infinity
    else keepCameraClear(camera.position, head, sweep, world, tuning.returnTime, delta)
    addCameraShake(camera.position, delta)
    followFacing(camera.quaternion, tiltTowardStar(shownView, camera.position, catching))
    const shownFov = blendStagedShot(camera, currentFov, delta)
    if (camera.fov !== shownFov) {
      camera.fov = shownFov
      camera.updateProjectionMatrix()
    }
    showPlayer(playerShownFrom(camera.position, feet, nearFade))
  })
}
