import { useFrame } from "@react-three/fiber"
import { useEffect, useMemo, useRef } from "react"
import { DoubleSide, type Mesh, Matrix4, Vector3 } from "three"
import { MeshBasicNodeMaterial } from "three/webgpu"
import { FLASH_SECONDS, sideFlash } from "./snapFlash"

const FLASH_COLOR = "#ffb02e"

const BRIGHTEST = 0.7

const LIFT = 0.01

const OVER_EVERYTHING = 20

const basis = new Matrix4()

const across = new Vector3()

const along = new Vector3()

const facing = new Vector3()

export function SnapFlash() {
  const mesh = useRef<Mesh>(null!)
  const material = useMemo(
    () =>
      new MeshBasicNodeMaterial({
        color: FLASH_COLOR,
        transparent: true,
        depthWrite: false,
        side: DoubleSide,
      }),
    [],
  )

  useEffect(() => () => material.dispose(), [material])

  useFrame(() => {
    const { side, startedAt } = sideFlash
    const age = performance.now() / 1000 - startedAt
    const shown = side !== null && age < FLASH_SECONDS
    mesh.current.visible = shown
    if (!side || !shown) return
    material.opacity = BRIGHTEST * (1 - age / FLASH_SECONDS)
    const width = side.across.length() * 2
    const height = side.along.length() * 2
    across.copy(side.across).normalize()
    along.copy(side.along).normalize()
    basis.makeBasis(across, along, facing.crossVectors(across, along))
    mesh.current.quaternion.setFromRotationMatrix(basis)
    mesh.current.position.copy(side.center).addScaledVector(side.normal, LIFT)
    mesh.current.scale.set(width, height, 1)
  })

  return (
    <mesh ref={mesh} material={material} renderOrder={OVER_EVERYTHING} visible={false}>
      <planeGeometry />
    </mesh>
  )
}
