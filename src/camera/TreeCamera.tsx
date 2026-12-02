import { OrbitControls } from "@react-three/drei"
import { useTreeCamera } from "./useTreeCamera"

const AZIMUTH_FROM = Math.PI / 2

const AZIMUTH_TO = Math.PI

const POLAR_FROM = Math.PI / 5

const POLAR_TO = Math.PI / 1.8

export function TreeCamera() {
  const controls = useTreeCamera()

  return (
    <OrbitControls
      ref={controls}
      enablePan
      enableZoom
      enableRotate
      minAzimuthAngle={AZIMUTH_FROM}
      maxAzimuthAngle={AZIMUTH_TO}
      minPolarAngle={POLAR_FROM}
      maxPolarAngle={POLAR_TO}
      makeDefault
    />
  )
}
