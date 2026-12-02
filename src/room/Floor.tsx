import { FLOOR_PART } from "./roomModels"
import { useFloor } from "./useFloor"

export function Floor() {
  const { tiles, geometry, material, count } = useFloor()

  return (
    <instancedMesh
      ref={tiles}
      name={FLOOR_PART}
      args={[geometry, material, count]}
      castShadow
      receiveShadow
    />
  )
}
