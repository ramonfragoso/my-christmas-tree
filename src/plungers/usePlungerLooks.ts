import { useMemo } from "react"
import {
  type BufferGeometry,
  type Material,
  MeshStandardMaterial,
  SphereGeometry,
  Vector2,
} from "three"
import { partOf } from "@/models/modelPart"
import { useModel } from "@/models/useModel"
import { fadeNearCamera } from "@/nearFade/nearFade"
import { PROPS_MODEL } from "@/props/propModels"
import { BALL_KINDS, type BallKind } from "./ballKinds"
import type { PlungerModelSize } from "./plungerShape"

const CUP_PART = "plunger_cup"

const HANDLE_PART = "plunger_handle"

const BALL_PART_PREFIX = "ball_"

const CUP_OUT_ALONG_MINUS_Z = -Math.PI / 2

const UNIT_RADIUS = 1

const BALL_SEGMENTS = 32

const BALL_NORMAL_SCALE = new Vector2(1, -1)

const FULL_MAP = 1

const PAINTED_METALNESS = 0.35

type Nodes = ReturnType<typeof useModel>["nodes"]

export type PlungerLooks = ReturnType<typeof buildLooks>

const builtLooks = new WeakMap<Nodes, PlungerLooks>()

export function usePlungerLooks() {
  const { nodes } = useModel(PROPS_MODEL)
  return useMemo(() => looksOf(nodes), [nodes])
}

function looksOf(nodes: Nodes) {
  const built = builtLooks.get(nodes) ?? buildLooks(nodes)
  builtLooks.set(nodes, built)
  return built
}

function buildLooks(nodes: Nodes) {
  const cup = partOf(nodes, PROPS_MODEL, CUP_PART)
  const handle = partOf(nodes, PROPS_MODEL, HANDLE_PART)
  const cupGeometry = cup.geometry.clone().rotateX(CUP_OUT_ALONG_MINUS_Z)
  const handleGeometry = handle.geometry.clone().rotateX(CUP_OUT_ALONG_MINUS_Z)
  const balls = Object.fromEntries(
    BALL_KINDS.map((kind) => [
      kind,
      ballMaterial(partOf(nodes, PROPS_MODEL, `${BALL_PART_PREFIX}${kind}`).material),
    ]),
  ) as Record<BallKind, MeshStandardMaterial>
  return {
    cup: { geometry: cupGeometry, material: fadeNearCamera(cup.material) },
    handle: { geometry: handleGeometry, material: fadeNearCamera(handle.material) },
    ball: new SphereGeometry(UNIT_RADIUS, BALL_SEGMENTS, BALL_SEGMENTS),
    balls,
    model: measured(cupGeometry, handleGeometry),
  }
}

function ballMaterial(source: Material) {
  const { map, normalMap, roughnessMap, metalnessMap } = source as MeshStandardMaterial
  return fadeNearCamera(
    new MeshStandardMaterial({
      map,
      normalMap,
      roughnessMap,
      metalnessMap,
      metalness: PAINTED_METALNESS,
      roughness: FULL_MAP,
      normalScale: BALL_NORMAL_SCALE.clone(),
    }),
  )
}

function measured(cup: BufferGeometry, handle: BufferGeometry): PlungerModelSize {
  cup.computeBoundingBox()
  handle.computeBoundingBox()
  const cupBox = cup.boundingBox!
  const handleBox = handle.boundingBox!
  return {
    length: handleBox.max.z,
    cupRadius: (cupBox.max.x - cupBox.min.x) / 2,
    cupDepth: cupBox.max.z,
    handleStart: handleBox.min.z,
    handleRadius: (handleBox.max.x - handleBox.min.x) / 2,
  }
}
