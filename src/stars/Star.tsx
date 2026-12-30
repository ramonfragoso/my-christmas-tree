import { useTreeStar } from "./useTreeStar"

export function Star() {
  const { stars, groups } = useTreeStar()

  return stars.map(({ kind, geometry, material }) => (
    <group
      key={kind}
      ref={(group) => {
        groups.current[kind] = group
      }}
    >
      <mesh name={kind} geometry={geometry} material={material} castShadow receiveShadow />
    </group>
  ))
}
