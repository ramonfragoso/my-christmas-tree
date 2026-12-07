import { type RootState, useFrame, useThree } from "@react-three/fiber"
import { useLayoutEffect, useMemo } from "react"
import { OrthographicCamera } from "three"
import {
  AXIS_VIEW_BACK_OFF,
  axisFraming,
  type AxisView,
  axisViewFacing,
  towardCamera,
} from "./axisView"

const NEAR = 0.1

const FAR = AXIS_VIEW_BACK_OFF * 2

type SceneCamera = RootState["camera"]

export function AxisViewCamera({ view }: { view: AxisView }) {
  const camera = useMemo(() => new OrthographicCamera(), [])
  const set = useThree((state) => state.set)
  const get = useThree((state) => state.get)

  useLayoutEffect(() => {
    const replaced: SceneCamera = get().camera
    set({ camera: camera as SceneCamera })
    return () => set({ camera: replaced })
  }, [camera, get, set])

  useFrame(({ size }) => {
    const halfHeight = axisFraming.height / 2
    const halfWidth = (halfHeight * size.width) / size.height
    camera.position.copy(axisFraming.center).addScaledVector(towardCamera(view), AXIS_VIEW_BACK_OFF)
    camera.quaternion.copy(axisViewFacing(view))
    if (camera.top === halfHeight && camera.right === halfWidth) return
    camera.left = -halfWidth
    camera.right = halfWidth
    camera.top = halfHeight
    camera.bottom = -halfHeight
    camera.near = NEAR
    camera.far = FAR
    camera.updateProjectionMatrix()
  })

  return null
}
