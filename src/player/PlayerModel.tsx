import { usePlayerModel } from "./usePlayerModel"

export function PlayerModel() {
  const { model, facing } = usePlayerModel()

  return (
    <group ref={facing}>
      <primitive object={model} />
    </group>
  )
}
