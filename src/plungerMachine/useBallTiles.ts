import { useThree } from "@react-three/fiber"
import { useEffect } from "react"
import { Mesh } from "three"
import type { WebGPURenderer } from "three/webgpu"
import { BALL_KINDS } from "@/plungers/ballKinds"
import { usePlungerLooks } from "@/plungers/usePlungerLooks"
import { drawTiles } from "@/render/drawTiles"
import { ballImages, setBallImages } from "./ballPicker"

const TILE_PIXELS = 256

export const BALL_BACKDROP = "#1c1917"

const BALL_ROOM = 0.7

const drawing = { started: false }

export function useBallTiles() {
  const renderer = useThree((state) => state.gl) as unknown as WebGPURenderer
  const surroundings = useThree((state) => state.scene.environment)
  const looks = usePlungerLooks()

  useEffect(() => {
    if (drawing.started) return
    drawing.started = true
    void drawTiles({
      renderer,
      surroundings,
      pixels: TILE_PIXELS,
      backdrop: BALL_BACKDROP,
      room: BALL_ROOM,
      subjects: BALL_KINDS.map((kind) => ({
        id: kind,
        model: () => new Mesh(looks.ball, looks.balls[kind]),
      })),
      onDrawn: (kind, image) => setBallImages({ ...ballImages(), [kind]: image }),
    })
  }, [renderer, surroundings, looks])
}
