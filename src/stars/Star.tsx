import { type StarKind, useChosenStar } from "./stars"
import { useSpinningStar } from "./useSpinningStar"

export function Star() {
  const chosen = useChosenStar()
  return chosen && <SpinningStar key={chosen} kind={chosen} />
}

function SpinningStar({ kind }: { kind: StarKind }) {
  const { spinning, geometry, material, name } = useSpinningStar(kind)

  return (
    <group ref={spinning}>
      <mesh name={name} geometry={geometry} material={material} castShadow receiveShadow />
    </group>
  )
}
