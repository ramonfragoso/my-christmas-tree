import { useThree } from "@react-three/fiber"
import { useEffect } from "react"
import { type Material, Mesh, type MeshStandardMaterial, Vector3 } from "three"
import type { WebGPURenderer } from "three/webgpu"
import { drawTiles } from "@/render/drawTiles"
import { STAR_KINDS, type StarKind } from "@/stars/starKinds"
import { useStarParts } from "@/stars/useStarParts"
import { addStarImage } from "./starPanel"

const TILE_PIXELS = 256

const TILE_BACKDROP = "#1f5a4a"

const TILE_ROOM = 0.86

const SEEN_FROM = new Vector3(0.35, 0.12, 1).normalize()

const drawing = { started: false }

export function useStarTiles() {
  const renderer = useThree((state) => state.gl) as unknown as WebGPURenderer
  const surroundings = useThree((state) => state.scene.environment)
  const parts = useStarParts()

  useEffect(() => {
    if (drawing.started) return
    drawing.started = true
    void drawTiles({
      renderer,
      surroundings,
      pixels: TILE_PIXELS,
      backdrop: TILE_BACKDROP,
      room: TILE_ROOM,
      subjects: STAR_KINDS.map((kind) => ({
        id: kind,
        seenFrom: SEEN_FROM,
        model: () => new Mesh(parts[kind].geometry, unshaded(parts[kind].material)),
      })),
      onDrawn: (kind, image) => addStarImage(kind as StarKind, image),
    })
  }, [renderer, surroundings, parts])
}

function unshaded(material: Material) {
  const copy = material.clone() as MeshStandardMaterial
  copy.color.set("#ffffff")
  return copy
}
