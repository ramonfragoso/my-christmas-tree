import { BallCollider, RigidBody } from "@react-three/rapier"
import { useMemo } from "react"
import { BALL_COUNT, makeBallSpecs } from "./ballSpecs"
import { useBallThrowing } from "@/throwing/useBallThrowing"
import { useBallGrabbing } from "./useBallGrabbing"

const BOUNCINESS = 0.6

const UNIT_RADIUS = 1

const SEGMENTS = 32

export function Balls() {
  const specs = useMemo(() => makeBallSpecs(BALL_COUNT), [])
  const { bodies, shapes, held } = useBallGrabbing(specs)
  useBallThrowing({ bodies, held, specs })

  return (
    <>
      {specs.map(({ radius, color, position }, index) => (
        <RigidBody
          key={index}
          ref={(body) => {
            bodies.current[index] = body
          }}
          colliders={false}
          position={position}
          restitution={BOUNCINESS}
        >
          <BallCollider args={[radius]} />
          <mesh
            ref={(shape) => {
              shapes.current[index] = shape
            }}
            scale={radius}
            castShadow
            receiveShadow
          >
            <sphereGeometry args={[UNIT_RADIUS, SEGMENTS, SEGMENTS]} />
            <meshStandardMaterial color={color} />
          </mesh>
        </RigidBody>
      ))}
    </>
  )
}
