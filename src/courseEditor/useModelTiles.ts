import { useThree } from "@react-three/fiber"
import { useEffect } from "react"
import type { WebGPURenderer } from "three/webgpu"
import { useModel } from "@/models/useModel"
import { PROPS_MODEL } from "@/props/propModels"
import { usePropLooks } from "@/props/usePropLooks"
import { drawModelTiles } from "./modelTiles"
import { plungerStandIn } from "./plungerStandIn"

export function useModelTiles() {
  const renderer = useThree((state) => state.gl) as unknown as WebGPURenderer
  const scene = useThree((state) => state.scene)
  const looks = usePropLooks()
  const { nodes } = useModel(PROPS_MODEL)

  useEffect(() => {
    const plunger = plungerStandIn(nodes)
    void drawModelTiles(renderer, looks, plunger, scene.environment).finally(() => {
      for (const { geometry } of plunger) geometry.dispose()
    })
  }, [renderer, looks, nodes, scene])
}
