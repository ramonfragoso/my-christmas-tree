import type { RefObject } from "react"
import type { Object3D } from "three"
import { useBlobShadow } from "./useBlobShadow"

const UNIT = 1

export function BlobShadow({ of }: { of: RefObject<Object3D | null> }) {
  const { blob, material } = useBlobShadow(of)

  return (
    <mesh ref={blob} material={material} frustumCulled={false}>
      <planeGeometry args={[UNIT, UNIT]} />
    </mesh>
  )
}
