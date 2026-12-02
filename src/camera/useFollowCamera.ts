import { useFrame, useThree } from "@react-three/fiber"
import { type RefObject, useMemo } from "react"
import { MathUtils, type Object3D, type PerspectiveCamera, Vector3 } from "three"
import type { OrbitView } from "@/player/orbitView"
import { aimState } from "@/throwing/aimState"
import { useAimTuning } from "@/throwing/useAimTuning"
import { followPosition, type Framing } from "./followCamera"
import { useFollowCameraTuning } from "./useFollowCameraTuning"

export function useFollowCamera(lookTarget: RefObject<Object3D>, view: RefObject<OrbitView>) {
  const camera = useThree((state) => state.camera) as PerspectiveCamera
  const { distance, shoulder, fov } = useFollowCameraTuning()
  const aim = useAimTuning()
  const lookAt = useMemo(() => new Vector3(), [])
  const framing = useMemo<Framing>(() => ({ distance: 0, shoulder: 0 }), [])

  useFrame(() => {
    lookTarget.current.getWorldPosition(lookAt)
    const blend = MathUtils.smoothstep(aimState.blend, 0, 1)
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
    followPosition(camera.position, lookAt, view.current, framing)
    lookAt.x += Math.cos(view.current.yaw) * framing.shoulder * blend
    lookAt.z -= Math.sin(view.current.yaw) * framing.shoulder * blend
    camera.lookAt(lookAt)
  })
}
