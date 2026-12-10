import { useMemo } from "react"
import { partOf } from "@/models/modelPart"
import { useModel } from "@/models/useModel"
import { Floor } from "./Floor"
import { RoofShadow } from "./RoofShadow"
import { ROOM_MODEL, ROOM_PARTS } from "./roomModels"
import { Trunk } from "./Trunk"

export function Room() {
  const { nodes } = useModel(ROOM_MODEL)
  const parts = useMemo(
    () => ROOM_PARTS.map((name) => ({ name, ...partOf(nodes, ROOM_MODEL, name) })),
    [nodes],
  )

  return (
    <group name="room">
      <Floor />
      <RoofShadow />
      <Trunk />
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
