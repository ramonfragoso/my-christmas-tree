import { useThree } from "@react-three/fiber"
import { useEffect } from "react"
import type { WebGPURenderer } from "three/webgpu"
import { useSurfaceMaterials } from "@/surfaces/useSurfaceMaterials"
import { drawSurfaceTiles } from "./surfaceTiles"

export function useSurfaceTiles() {
  const renderer = useThree((state) => state.gl) as unknown as WebGPURenderer
  const scene = useThree((state) => state.scene)
  const materials = useSurfaceMaterials()

  useEffect(() => {
    void drawSurfaceTiles(renderer, materials, scene.environment)
  }, [renderer, materials, scene])
}
