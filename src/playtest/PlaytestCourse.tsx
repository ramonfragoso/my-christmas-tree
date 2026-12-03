import { CuboidCollider, RigidBody } from "@react-three/rapier"
import type { Vector3Tuple } from "three"
import { playtestAllowed } from "./playtestAccess"
import { usePlaytestCourse } from "./usePlaytestCourse"
import { usePlaytestTuning } from "./usePlaytestTuning"

const FIXED = "fixed"

const UNIT = 1

export function PlaytestCourse() {
  if (!playtestAllowed()) return null
  return <ShownPlaytestCourse />
}

function ShownPlaytestCourse() {
  const { visible } = usePlaytestTuning()
  if (!visible) return null
  return <Course />
}

function Course() {
  const { blocks, boxes, atlas } = usePlaytestCourse()

  return (
    <>
      <RigidBody type={FIXED} colliders={false}>
        {boxes.map(({ center, size, tilt }, index) => (
          <CuboidCollider
            key={index}
            args={halfOf(size)}
            position={center}
            rotation={[tilt, 0, 0]}
          />
        ))}
      </RigidBody>
      <instancedMesh
        ref={blocks}
        args={[undefined, undefined, boxes.length]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[UNIT, UNIT, UNIT]} />
        <meshStandardMaterial />
      </instancedMesh>
      <mesh geometry={atlas.geometry}>
        <meshBasicMaterial map={atlas.texture} transparent depthWrite={false} />
      </mesh>
    </>
  )
}

function halfOf([x, y, z]: Vector3Tuple): Vector3Tuple {
  return [x / 2, y / 2, z / 2]
}
