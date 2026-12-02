import { useRef } from "react"
import type { Group, Vector3Tuple } from "three"
import { Orbs } from "@/orbs/Orbs"
import { useLevels } from "./useLevels"
import { useTreeSpin } from "./useTreeSpin"
import { useTreeTuning } from "./useTreeTuning"

export function Tree() {
  const tree = useRef<Group>(null!)
  const tuning = useTreeTuning()
  const position = tuning.position as Vector3Tuple
  const scale = tuning.scale as Vector3Tuple
  const rotation = tuning.rotation as Vector3Tuple
  const levels = useLevels()
  useTreeSpin(tree, tuning)

  return (
    <group ref={tree} position={position} scale={scale} rotation={rotation}>
      {levels.map(({ copy, y, scale: levelScale, turn }, index) => (
        <group key={index} position={[0, y, 0]} scale={levelScale} rotation={[0, turn, 0]}>
          <primitive object={copy} />
        </group>
      ))}
      <Orbs tree={tree} />
    </group>
  )
}
