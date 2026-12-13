import { ENVIRONMENT_PARTS } from "./roomModels"
import { useEnvironmentParts } from "./useEnvironmentParts"

type EnvironmentProps = { partNames?: readonly string[] }

export function Environment({ partNames = ENVIRONMENT_PARTS }: EnvironmentProps) {
  const parts = useEnvironmentParts(partNames)

  return (
    <group name="environment">
      {parts.map(({ name, geometry, material }) => (
        <mesh
          key={name}
          name={name}
          geometry={geometry}
          material={material}
          castShadow
          receiveShadow
        />
      ))}
    </group>
  )
}
