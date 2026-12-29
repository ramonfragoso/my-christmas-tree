import { useFrame } from "@react-three/fiber"
import { ConvexHullCollider, type RapierCollider, RigidBody } from "@react-three/rapier"
import { useMemo, useRef } from "react"
import { MathUtils, type Mesh, Quaternion, Vector3 } from "three"
import { doorSwing } from "./doorSwing"
import { FULL_SWING_DEGREES } from "./doubleDoor"
import { useDoorPanel } from "./useDoorPanel"

const HINGE_AXIS = new Vector3(0, 1, 0)

type DoorPanelProps = { name: string; tunedShare: number }

export function DoorPanel({ name, tunedShare }: DoorPanelProps) {
  const { position, quaternion, geometry, material, outline, turnIntoRoom } = useDoorPanel(name)
  const panel = useRef<Mesh>(null!)
  const collider = useRef<RapierCollider>(null)
  const turn = useMemo(() => new Quaternion(), [])

  useFrame(() => {
    const share = Math.max(tunedShare, doorSwing.opening)
    const angle = turnIntoRoom * share * MathUtils.degToRad(FULL_SWING_DEGREES)
    panel.current.rotation.y = angle
    const solid = collider.current
    if (!solid) return
    solid.setEnabled(!doorSwing.passable)
    solid.setRotationWrtParent(turn.setFromAxisAngle(HINGE_AXIS, angle))
  })

  return (
    <>
      <group position={position} quaternion={quaternion}>
        <mesh ref={panel} name={name} geometry={geometry} material={material} receiveShadow />
      </group>
      <RigidBody type="fixed" colliders={false} position={position} quaternion={quaternion}>
        <ConvexHullCollider ref={collider} args={[outline]} />
      </RigidBody>
    </>
  )
}
