import { UNSHADOWING_PARTS } from "./roomModels"
import { useEnvironmentParts } from "./useEnvironmentParts"

export function Environment() {
  const parts = useEnvironmentParts()

  return (
    <group name="environment">
      {parts.map(({ name, geometry, material }) => (
        <mesh
          key={name}
          name={name}
          geometry={geometry}
          material={material}
          castShadow={!UNSHADOWING_PARTS.includes(name)}
          receiveShadow
        />
      ))}
    </group>
  )
}
