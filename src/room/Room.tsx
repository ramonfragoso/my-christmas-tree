import { Environment } from "./Environment"
import { RoofShadow } from "./RoofShadow"
import { Trunk } from "./Trunk"

export function Room() {
  return (
    <group name="room">
      <Environment />
      <RoofShadow />
      <Trunk />
    </group>
  )
}
