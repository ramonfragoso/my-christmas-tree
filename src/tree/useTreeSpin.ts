import { useFrame } from "@react-three/fiber"
import type { RefObject } from "react"
import type { Group } from "three"

type Spin = { autoRotate: boolean; rotationSpeed: number }

export function useTreeSpin(tree: RefObject<Group>, { autoRotate, rotationSpeed }: Spin) {
  useFrame(() => {
    if (autoRotate) tree.current.rotation.y += rotationSpeed
  })
}
