import type { RapierRigidBody } from "@react-three/rapier"
import { createRef, useEffect, useMemo } from "react"
import type { Material, Vector3 } from "three"
import type { ModelPart } from "@/models/modelPart"
import { orbScale } from "@/orbs/orbs"
import { orbCenter } from "@/orbs/orbSpacing"
import { orbTop, stackChain } from "./chainLinks"
import { useOrbLabTuning } from "./useOrbLabTuning"

const CHAIN_GAP_ABOVE_ORB = 0.19

export type HangingOrbParts = {
  orb: ModelPart
  chain: readonly ModelPart[]
  point: Vector3
  normal: Vector3
  size: number
}

export function useHangingOrb({ orb, chain, point, normal, size }: HangingOrbParts) {
  const { wireframe } = useOrbLabTuning()
  const scale = orbScale(size)
  const center = useMemo(() => orbCenter(point.clone(), point, normal, size), [point, normal, size])
  const chainStart = useMemo(
    () => normal.clone().multiplyScalar(size + CHAIN_GAP_ABOVE_ORB),
    [normal, size],
  )
  const links = useMemo(() => stackChain(chain, scale, normal), [chain, scale, normal])
  const orbAnchor = useMemo(() => orbTop(orb, scale, normal), [orb, scale, normal])
  const linkBodies = useMemo(() => chain.map(() => createRef<RapierRigidBody>()), [chain])
  const orbMaterial = useLabMaterial(orb.material, wireframe)
  const chainMaterials = useLabMaterials(chain, wireframe)

  return {
    scale,
    center,
    chainStart,
    links,
    orbAnchor,
    linkBodies,
    orbMaterial,
    chainMaterials,
  }
}

function useLabMaterial(material: Material, wireframe: boolean) {
  const copy = useMemo(() => labCopyOf(material, wireframe), [material, wireframe])
  useEffect(() => () => copy.dispose(), [copy])
  return copy
}

function useLabMaterials(parts: readonly ModelPart[], wireframe: boolean) {
  const copies = useMemo(
    () => parts.map((part) => labCopyOf(part.material, wireframe)),
    [parts, wireframe],
  )
  useEffect(() => () => copies.forEach((copy) => copy.dispose()), [copies])
  return copies
}

function labCopyOf(material: Material, wireframe: boolean) {
  const copy = material.clone()
  if ("wireframe" in copy) copy.wireframe = wireframe
  return copy
}
