import { useDust } from "./useDust"

const OVER_THE_BLOB_SHADOW = 1

export function Dust() {
  const { mesh, geometry, material } = useDust()

  return (
    <mesh
      ref={mesh}
      geometry={geometry}
      material={material}
      frustumCulled={false}
      renderOrder={OVER_THE_BLOB_SHADOW}
    />
  )
}
