import { useMemo } from "react"
import { nodeOf, partOf } from "@/models/modelPart"
import { useModel } from "@/models/useModel"
import { PAINTING_MODEL, PAINTING_PARTS } from "./roomModels"

export function Painting() {
  const { nodes } = useModel(PAINTING_MODEL)
  const parts = useMemo(
    () =>
      PAINTING_PARTS.map((name) => ({
        name,
        node: nodeOf(nodes, PAINTING_MODEL, name),
        ...partOf(nodes, PAINTING_MODEL, name),
      })),
    [nodes],
  )

  return (
    <group>
      {parts.map(({ name, node, geometry, material }) => (
        <mesh
          key={name}
          name={name}
          geometry={geometry}
          material={material}
          position={node.position}
          quaternion={node.quaternion}
          scale={node.scale}
          castShadow
          receiveShadow
        />
      ))}
    </group>
  )
}
