import { useFrame } from "@react-three/fiber"
import type { RefObject } from "react"
import type { PointLight, Vector3Tuple } from "three"
import { swayEmber, swayFire, type Sway } from "./lightSway"

type SwayingLights = {
  fire: RefObject<PointLight>
  ember: RefObject<PointLight>
  fireRest: Vector3Tuple
  sway: Sway
}

export function useLightSway({ fire, ember, fireRest, sway }: SwayingLights) {
  useFrame(({ clock }) => {
    const seconds = clock.getElapsedTime()
    swayFire(fire.current.position, fireRest, seconds, sway)
    swayEmber(ember.current.position, seconds, sway)
  })
}
