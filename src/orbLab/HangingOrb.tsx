import { type RapierRigidBody, RigidBody, useRopeJoint } from "@react-three/rapier"
import type { RefObject } from "react"
import { type Anchor, anchorOf } from "./chainLinks"
import { type HangingOrbParts, useHangingOrb } from "./useHangingOrb"

const DYNAMIC = "dynamic"

const HULL = "hull"

type HangingOrbProps = HangingOrbParts & { body: RefObject<RapierRigidBody | null> }

export function HangingOrb({ body, ...parts }: HangingOrbProps) {
  const { scale, center, chainStart, links, orbAnchor, linkBodies, orbMaterial, chainMaterials } =
    useHangingOrb(parts)

  return (
    <group position={center}>
      <RigidBody ref={body} type={DYNAMIC} colliders={HULL}>
        <mesh
          geometry={parts.orb.geometry}
          material={orbMaterial}
          scale={scale}
          castShadow
          receiveShadow
        />
      </RigidBody>
      <group position={chainStart}>
        {links.map((link, index) => (
          <RigidBody key={index} ref={linkBodies[index]} type={DYNAMIC} colliders={HULL}>
            <mesh
              geometry={parts.chain[index].geometry}
              material={chainMaterials[index]}
              scale={scale}
              position={parts.normal.clone().multiplyScalar(link.y)}
              castShadow
              receiveShadow
            />
          </RigidBody>
        ))}
      </group>
      {links.length > 0 && (
        <Rope
          from={body}
          to={linkBodies[0]}
          fromAnchor={anchorOf(orbAnchor)}
          toAnchor={anchorOf(links[0].bottom)}
          length={links[0].length}
        />
      )}
      {links.slice(1).map((link, index) => (
        <Rope
          key={index}
          from={linkBodies[index]}
          to={linkBodies[index + 1]}
          fromAnchor={anchorOf(links[index].top)}
          toAnchor={anchorOf(link.bottom)}
          length={link.length}
        />
      ))}
    </group>
  )
}

type RopeProps = {
  from: RefObject<RapierRigidBody | null>
  to: RefObject<RapierRigidBody | null>
  fromAnchor: Anchor
  toAnchor: Anchor
  length: number
}

function Rope({ from, to, fromAnchor, toAnchor, length }: RopeProps) {
  useRopeJoint(from as RefObject<RapierRigidBody>, to as RefObject<RapierRigidBody>, [
    fromAnchor,
    toAnchor,
    length,
  ])
  return null
}
