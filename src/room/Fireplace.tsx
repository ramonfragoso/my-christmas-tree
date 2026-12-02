import { useFireplace } from "./useFireplace"

export function Fireplace() {
  const fireplace = useFireplace()
  return <primitive object={fireplace} />
}
