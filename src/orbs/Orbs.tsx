import { type RefObject, useEffect, useMemo, useRef } from "react"
import { type Group, Vector3 } from "three"
import type { ModelPart } from "@/models/modelPart"
import { type OrbPlacement, useChosenOrb, usePlacedOrbs } from "./orbPlacing"
import { orbScale } from "./orbs"
import { orbCenter } from "./orbSpacing"
import { useOrbModel } from "./useOrbModel"
import { useOrbPlacing } from "./useOrbPlacing"
import { useOrbsTuning } from "./useOrbsTuning"

const PREVIEW_OPACITY = 0.5

export function Orbs({ tree }: { tree: RefObject<Group> }) {
  const { size } = useOrbsTuning()
  const { orbs } = useOrbModel()
  const placed = usePlacedOrbs()
  const chosen = useChosenOrb()
  const preview = useRef<Group>(null!)
  useOrbPlacing(tree, preview, size)

  return (
    <>
      {placed.map((orb, index) => (
        <PlacedOrb key={index} orb={orb} part={orbs[orb.kind]} size={size} />
      ))}
      <group ref={preview} visible={false}>
        {chosen && <OrbPreview part={orbs[chosen]} size={size} />}
      </group>
    </>
  )
}

function PlacedOrb({ orb, part, size }: { orb: OrbPlacement; part: ModelPart; size: number }) {
  const center = useMemo(() => orbCenter(new Vector3(), orb.point, orb.normal, size), [orb, size])

  return (
    <group position={center}>
      <mesh
        geometry={part.geometry}
        material={part.material}
        scale={orbScale(size)}
        castShadow
        receiveShadow
      />
    </group>
  )
}

function OrbPreview({ part, size }: { part: ModelPart; size: number }) {
  const material = useMemo(() => {
    const seeThrough = part.material.clone()
    seeThrough.transparent = true
    seeThrough.opacity = PREVIEW_OPACITY
    return seeThrough
  }, [part])

  useEffect(() => () => material.dispose(), [material])

  return <mesh geometry={part.geometry} material={material} scale={orbScale(size)} />
}
