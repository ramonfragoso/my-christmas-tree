import type { Material, MeshStandardMaterial, Object3D } from "three"
import { partOf } from "@/models/modelPart"
import { useModel } from "@/models/useModel"
import { ENVIRONMENT_MODEL } from "@/room/roomModels"
import { createSurfaceMaterial } from "./surfaceMaterial"
import type { SurfaceId } from "./surfaceNames"
import { SURFACE_SOURCES } from "./surfaceSources"

type Nodes = Record<string, Object3D>

export type SurfaceMaterials = (surface: SurfaceId) => Material

const materialsOfModel = new WeakMap<Nodes, SurfaceMaterials>()

export function useSurfaceMaterials() {
  const { nodes } = useModel(ENVIRONMENT_MODEL)
  const known = materialsOfModel.get(nodes)
  if (known) return known
  const materials = keptMaterials(nodes)
  materialsOfModel.set(nodes, materials)
  return materials
}

function keptMaterials(nodes: Nodes): SurfaceMaterials {
  const kept = new Map<SurfaceId, Material>()
  return (surface) => {
    const existing = kept.get(surface)
    if (existing) return existing
    const { part, tileMeters, mottled = false } = SURFACE_SOURCES[surface]
    const source = partOf(nodes, ENVIRONMENT_MODEL, part).material as MeshStandardMaterial
    const material = createSurfaceMaterial({ source, tileMeters, mottled })
    kept.set(surface, material)
    return material
  }
}
