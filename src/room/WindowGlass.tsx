import { WINDOW_GLASS_PART } from "./roomModels"
import { useWindowGlass } from "./useWindowGlass"

const LETS_MOONLIGHT_THROUGH = false

export function WindowGlass() {
  const { geometry, material } = useWindowGlass()

  return (
    <mesh
      name={WINDOW_GLASS_PART}
      geometry={geometry}
      material={material}
      castShadow={LETS_MOONLIGHT_THROUGH}
      receiveShadow
    />
  )
}
