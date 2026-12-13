import { useRef } from "react"
import type { Group, Vector3Tuple } from "three"
import { Orbs } from "@/orbs/Orbs"
import { TreeColliders } from "./TreeColliders"
import { useLevels } from "./useLevels"
import { useTreeSpin } from "./useTreeSpin"
import { useTreeTuning } from "./useTreeTuning"

export function Tree() {
  const tree = useRef<Group>(null!)
  const tuning = useTreeTuning()
  const position = tuning.position as Vector3Tuple
  const rotation = tuning.rotation as Vector3Tuple
  const { levels, placements, topping } = useLevels(tuning.levelSpacing)
  useTreeSpin(tree, tuning)
  const layout = { ...tuning, position, rotation }

  return (
    <>
      <group ref={tree} position={position} scale={tuning.scale} rotation={rotation}>
        <group position={[0, tuning.hemHeight, 0]} scale={tuning.levelSize}>
          {levels.map(({ copy, y, scale: levelScale, turn, isTop }, index) => (
            <group key={index} position={[0, y, 0]} scale={levelScale} rotation={[0, turn, 0]}>
              <primitive object={copy} />
              {isTop && <primitive object={topping} />}
            </group>
          ))}
        </group>
        <Orbs tree={tree} />
      </group>
      <TreeColliders placements={placements} layout={layout} />
    </>
  )
}
