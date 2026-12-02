import { useFrame, useThree } from "@react-three/fiber"
import { useEffect, useMemo, useRef } from "react"
import { type PerspectiveCamera, Vector3 } from "three"
import type { OrbitControls } from "three-stdlib"
import { useTreeHeight } from "@/tree/treeHeight"
import { clampZoom, EASE_PER_FRAME, firstViewPosition, framingFor } from "./treeFraming"

const USER_ZOOM_THRESHOLD = 0.1

export function useTreeCamera() {
  const camera = useThree((state) => state.camera) as PerspectiveCamera
  const controls = useRef<OrbitControls>(null)
  const treeHeight = useTreeHeight()
  const framing = useMemo(() => framingFor(treeHeight, camera.fov), [treeHeight, camera])
  const follow = useRef({
    started: false,
    baseDistance: 0,
    distance: 0,
    zoom: 1,
    center: new Vector3(),
    direction: new Vector3(),
  })

  useEffect(() => {
    if (!framing) return
    const state = follow.current
    if (state.started && state.baseDistance !== framing.distance) {
      state.zoom = clampZoom(state.distance / framing.distance)
    }
    state.baseDistance = framing.distance
    state.center.copy(framing.center)
    if (state.started) return
    state.started = true
    state.distance = framing.distance
    state.zoom = 1
    firstViewPosition(camera.position, framing)
    camera.lookAt(framing.center)
    controls.current?.target.copy(framing.center)
    controls.current?.update()
  }, [framing, camera])

  useFrame(() => {
    const state = follow.current
    const orbit = controls.current
    if (!state.started || !orbit) return
    orbit.update()
    const orbitDistance = orbit.getDistance()
    if (Math.abs(orbitDistance - state.baseDistance * state.zoom) > USER_ZOOM_THRESHOLD) {
      state.zoom = clampZoom(orbitDistance / state.baseDistance)
      state.distance = orbitDistance
    }
    state.distance += (state.baseDistance * state.zoom - state.distance) * EASE_PER_FRAME
    state.direction.subVectors(camera.position, orbit.target).normalize()
    camera.position.copy(orbit.target).addScaledVector(state.direction, state.distance)
    orbit.target.lerp(state.center, EASE_PER_FRAME)
  })

  return controls
}
