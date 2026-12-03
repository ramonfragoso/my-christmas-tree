import { useFrame, useThree } from "@react-three/fiber"
import { type RefObject, useMemo } from "react"
import { MathUtils, type Object3D, type PerspectiveCamera, Vector3 } from "three"
import type { OrbitView } from "@/player/orbitView"
import { isPlayerFrozen } from "@/player/playerSpawn"
import { playerSpot } from "@/player/playerSpot"
import { aimState } from "@/throwing/aimState"
import { useAimTuning } from "@/throwing/useAimTuning"
import { dampFollow, type FollowDamping, type PlayerFooting } from "./followDamping"
import { followPosition, type Framing } from "./followCamera"
import { useFollowCameraTuning } from "./useFollowCameraTuning"

export function useFollowCamera(lookTarget: RefObject<Object3D>, view: RefObject<OrbitView>) {
  const camera = useThree((state) => state.camera) as PerspectiveCamera
  const tuning = useFollowCameraTuning()
  const { distance, shoulder, fov, lookHeight } = tuning
  const aim = useAimTuning()
  const followed = useMemo(() => new Vector3(), [])
  const aimed = useMemo(() => new Vector3(), [])
  const live = useMemo(() => new Vector3(), [])
  const framing = useMemo<Framing>(() => ({ distance: 0, shoulder: 0 }), [])
  const footing = useMemo<PlayerFooting>(() => ({ onSomething: true, restingLookHeight: 0 }), [])
  const damping = useMemo<FollowDamping>(
    () => ({ horizontalTime: 0, verticalTime: 0, verticalMargin: 0 }),
    [],
  )

  useFrame((_, delta) => {
    if (isPlayerFrozen()) return
    const blend = MathUtils.smoothstep(aimState.blend, 0, 1)
    lookTarget.current.getWorldPosition(live)
    footing.onSomething = playerSpot.grounded || playerSpot.hanging
    footing.restingLookHeight = playerSpot.groundHeight + lookHeight
    damping.horizontalTime = tuning.horizontalFollowTime * (1 - blend)
    damping.verticalTime = tuning.verticalFollowTime
    damping.verticalMargin = tuning.verticalMargin
    dampFollow(followed, live, footing, damping, delta)
    const charge = aimState.zoom
    const aimedDistance = MathUtils.lerp(aim.aimDistance, aim.chargedDistance, charge)
    const aimedFov = MathUtils.lerp(aim.aimFov, aim.chargedFov, charge)
    framing.distance = MathUtils.lerp(distance, aimedDistance, blend)
    framing.shoulder = MathUtils.lerp(shoulder, aim.aimShoulder, blend)
    const currentFov = MathUtils.lerp(fov, aimedFov, blend)
    if (camera.fov !== currentFov) {
      camera.fov = currentFov
      camera.updateProjectionMatrix()
    }
    followPosition(camera.position, followed, view.current, framing)
    aimed.copy(followed)
    aimed.x += Math.cos(view.current.yaw) * framing.shoulder * blend
    aimed.z -= Math.sin(view.current.yaw) * framing.shoulder * blend
    camera.lookAt(aimed)
  })
}
