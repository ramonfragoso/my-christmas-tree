import { type BufferGeometry, DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from "three"

export type AxisSlice = { y: number; halfThickness: number }

const SLICES_PER_HEIGHT = 120

const BESIDE_THE_SEAM = 0.0007

const IN_FRONT = 10

const profiles = new WeakMap<BufferGeometry, AxisSlice[]>()

export function axisProfileOf(geometry: BufferGeometry) {
  const before = profiles.get(geometry)
  if (before) return before
  const profile = sliceAlongAxis(geometry)
  profiles.set(geometry, profile)
  return profile
}

function sliceAlongAxis(geometry: BufferGeometry) {
  geometry.computeBoundingBox()
  const { min, max } = geometry.boundingBox!
  const mesh = new Mesh(geometry, new MeshBasicMaterial({ side: DoubleSide }))
  const raycaster = new Raycaster()
  const towardTheBack = new Vector3(0, 0, -1)
  const from = new Vector3()
  const step = (max.y - min.y) / SLICES_PER_HEIGHT
  const profile: AxisSlice[] = []
  for (let y = min.y + step / 2; y < (min.y + max.y) / 2; y += step) {
    raycaster.set(from.set(BESIDE_THE_SEAM, y, IN_FRONT), towardTheBack)
    const depths = raycaster.intersectObject(mesh).map((hit) => hit.point.z)
    if (depths.length === 0) continue
    const halfThickness = Math.min(Math.max(...depths), -Math.min(...depths))
    profile.push({ y, halfThickness })
  }
  return profile
}
