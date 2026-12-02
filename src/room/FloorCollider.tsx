import { CuboidCollider, RigidBody } from "@react-three/rapier"
import { useMemo } from "react"
import { useModelPart } from "@/models/useModelPart"
import { floorSlab } from "./floorGrid"
import { FLOOR_PART, ROOM_MODEL } from "./roomModels"
import { roomBoundaries } from "./roomBounds"

const FIXED = "fixed"

export function FloorCollider() {
  const { geometry } = useModelPart(ROOM_MODEL, FLOOR_PART)
  const slab = useMemo(() => floorSlab(geometry), [geometry])
  const boundaries = useMemo(() => roomBoundaries(slab), [slab])

  return (
    <RigidBody type={FIXED} colliders={false}>
      <CuboidCollider args={slab.halfSize} position={slab.center} />
      {boundaries.map(({ center, halfSize }, index) => (
        <CuboidCollider key={index} args={halfSize} position={center} />
      ))}
    </RigidBody>
  )
}
