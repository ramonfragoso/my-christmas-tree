import { useFrame, useThree } from "@react-three/fiber"
import { useRapier } from "@react-three/rapier"
import { type RefObject, useEffect, useMemo, useRef } from "react"
import { MathUtils, type Object3D, type PerspectiveCamera, Vector3 } from "three"
import { setNearFade, showPlayer } from "@/nearFade/nearFade"
import { playerShownFrom } from "@/nearFade/playerFade"
import { useNearFadeTuning } from "@/nearFade/useNearFadeTuning"
import type { OrbitView } from "@/player/orbitView"
import { isPlayerFrozen } from "@/player/playerSpawn"
import { PLAYER_HEIGHT, playerSpot } from "@/player/playerSpot"
import { useWalkTuning } from "@/player/useWalkTuning"
import { aimState } from "@/throwing/aimState"
import { useAimTuning } from "@/throwing/useAimTuning"
import { createCameraSweep, keepCameraClear, passThroughWalls } from "./cameraSweep"
import { boomAbove, followFacing, followPosition, type Framing } from "./followCamera"
import { dampFollow, type FollowDamping, keepUp, type PlayerFooting } from "./followDamping"
import { useFollowCameraTuning } from "./useFollowCameraTuning"

const ALL_OF_THE_PLAYER = 1

export function useFollowCamera(lookTarget: RefObject<Object3D>, view: RefObject<OrbitView>) {
  const camera = useThree((state) => state.camera) as PerspectiveCamera
  const { world, rapier } = useRapier()
  const tuning = useFollowCameraTuning()
  const { distance, shoulder, fov, lookHeight, collisionRadius } = tuning
  const aim = useAimTuning()
  const { maxWalkSpeed } = useWalkTuning()
  const nearFade = useNearFadeTuning()
  const running = useRef(0)
  const followed = useMemo(() => new Vector3(), [])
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
    const blend = MathUtils.smoothstep(aimState.blend, 0, 1)
    lookTarget.current.getWorldPosition(live)
    feet.copy(live).y -= lookHeight
    head.copy(feet).y += PLAYER_HEIGHT - collisionRadius
    footing.onSomething = playerSpot.grounded || playerSpot.hanging
    footing.restingLookHeight = playerSpot.groundHeight + lookHeight
    damping.horizontalTime = tuning.horizontalFollowTime * (1 - blend)
    damping.verticalTime = tuning.verticalFollowTime
    damping.verticalMargin = tuning.verticalMargin
    dampFollow(followed, live, footing, damping, delta)
    const speed = Math.hypot(playerSpot.velocity.x, playerSpot.velocity.z)
    const pace = MathUtils.smoothstep(speed, 0, maxWalkSpeed)
    running.current += (pace - running.current) * keepUp(tuning.runTime, delta)
    const charge = aimState.zoom
    const aimedDistance = MathUtils.lerp(aim.aimDistance, aim.chargedDistance, charge)
    const aimedFov = MathUtils.lerp(aim.aimFov, aim.chargedFov, charge)
    const followDistance = distance + tuning.runDistance * running.current
    const followFov = fov + tuning.runFov * running.current
    limits.nearest = tuning.nearestDistance
    limits.clearance = followed.y - Math.min(playerSpot.groundHeight, feet.y) - collisionRadius
    framing.distance = boomAbove(
      MathUtils.lerp(followDistance, aimedDistance, blend),
      view.current.elevation,
      limits,
    )
    framing.shoulder = MathUtils.lerp(shoulder, aim.aimShoulder, blend)
    const currentFov = MathUtils.lerp(followFov, aimedFov, blend)
    if (camera.fov !== currentFov) {
      camera.fov = currentFov
      camera.updateProjectionMatrix()
    }
    followPosition(camera.position, followed, view.current, framing)
    passThroughWalls(sweep, head, speed, world, delta)
    keepCameraClear(camera.position, head, sweep, world, tuning.returnTime, delta)
    followFacing(camera.quaternion, view.current)
    showPlayer(playerShownFrom(camera.position, feet, nearFade))
  })
}
