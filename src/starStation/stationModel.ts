import {
  BoxGeometry,
  type BufferGeometry,
  Color,
  CylinderGeometry,
  ExtrudeGeometry,
  Float32BufferAttribute,
  IcosahedronGeometry,
  Shape,
  type Vector3Tuple,
} from "three"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { color, luminance, mix, sin, vec3, vertexColor } from "three/tsl"
import { MeshStandardNodeMaterial } from "three/webgpu"
import { fadeNearCamera } from "@/nearFade/nearFade"
import type { PropBox, PropLook, PropPart } from "@/props/usePropLooks"
import { stationPower } from "./stationPower"

const RED = "#b3202e"

const DEEP_RED = "#7d1526"

const GREEN = "#1f7350"

const GOLD = "#e8ac3f"

const SNOW = "#b9ab95"

const OFF_GREY = "#8b8f92"

const GLOW = "#ffb52e"

const GLOW_STRENGTH = 0.9

const BREATHES_BY = 0.25

const BREATHES_AT = 2.6

const HALF_HEIGHT = 0.72

const DESK_TILT = 0.5

const DESK_AT: Vector3Tuple = [0, 0.98, 0.04]

const STAR_POINTS = 5

const STAR_RADIUS = 0.2

const STAR_WAIST = 0.52

type Placing = { at: Vector3Tuple; tilt?: number; roll?: number }

const made = { look: null as PropLook | null }

export function starStationLook(): PropLook {
  return (made.look ??= build())
}

function build(): PropLook {
  const body = mergeGeometries([
    painted(new CylinderGeometry(0.46, 0.56, 0.12, 8), DEEP_RED, { at: [0, 0.06, 0] }),
    painted(new CylinderGeometry(0.4, 0.46, 0.06, 8), GOLD, { at: [0, 0.15, 0] }),
    painted(new CylinderGeometry(0.2, 0.33, 0.68, 6), GREEN, { at: [0, 0.5, 0] }),
    painted(new CylinderGeometry(0.27, 0.27, 0.07, 6), GOLD, { at: [0, 0.76, 0] }),
    onDesk(new BoxGeometry(1.2, 0.14, 0.74), RED, [0, 0, 0]),
    onDesk(new BoxGeometry(1.28, 0.1, 0.1), SNOW, [0, 0.05, 0.37]),
    onDesk(new BoxGeometry(1.28, 0.1, 0.1), SNOW, [0, 0.05, -0.37]),
    onDesk(new BoxGeometry(0.1, 0.1, 0.84), SNOW, [0.6, 0.05, 0]),
    onDesk(new BoxGeometry(0.1, 0.1, 0.84), SNOW, [-0.6, 0.05, 0]),
    onDesk(new CylinderGeometry(0.28, 0.28, 0.04, 10), DEEP_RED, [0, 0.08, 0]),
    painted(new CylinderGeometry(0.025, 0.025, 0.3, 5), GOLD, { at: [0.5, 1.22, -0.28] }),
    painted(new CylinderGeometry(0.025, 0.025, 0.3, 5), GOLD, { at: [-0.5, 1.22, -0.28] }),
  ])
  const glowing = mergeGeometries([
    onDesk(starGeometry(), GOLD, [0, 0.1, 0]),
    onDesk(new CylinderGeometry(0.055, 0.065, 0.06, 7), GOLD, [0.44, 0.09, 0.16]),
    onDesk(new CylinderGeometry(0.055, 0.065, 0.06, 7), GOLD, [-0.44, 0.09, 0.16]),
    painted(new IcosahedronGeometry(0.075, 0), GOLD, { at: [0.5, 1.37, -0.28] }),
    painted(new IcosahedronGeometry(0.075, 0), GOLD, { at: [-0.5, 1.37, -0.28] }),
  ])
  const parts: PropPart[] = [
    { name: "star_station_body", geometry: body, material: bodyMaterial() },
    { name: "star_station_glow", geometry: glowing, material: glowMaterial() },
  ]
  return {
    parts,
    boxes: BOXES,
    half: [0.66, HALF_HEIGHT, 0.56],
    moving: [],
  }
}

const BOXES: PropBox[] = [
  { center: [0, 0.4 - HALF_HEIGHT, 0], half: [0.4, 0.4, 0.4] },
  { center: [0, 0.98 - HALF_HEIGHT, 0], half: [0.64, 0.24, 0.4] },
]

function bodyMaterial() {
  const material = new MeshStandardNodeMaterial({ roughness: 0.6, flatShading: true })
  const paint = vertexColor()
  const grey = color(OFF_GREY).mul(luminance(paint.rgb).mul(0.7).add(0.35))
  material.colorNode = mix(vec3(grey), paint.rgb, stationPower.light)
  return fadeNearCamera(material)
}

function glowMaterial() {
  const material = new MeshStandardNodeMaterial({ roughness: 0.4, flatShading: true })
  const breath = sin(stationPower.clock.mul(BREATHES_AT)).mul(BREATHES_BY).add(1)
  material.colorNode = mix(color(OFF_GREY).mul(0.6), color(GOLD), stationPower.light)
  material.emissiveNode = color(GLOW).mul(stationPower.light).mul(breath).mul(GLOW_STRENGTH)
  return fadeNearCamera(material)
}

function onDesk(geometry: BufferGeometry, paint: string, at: Vector3Tuple) {
  geometry.translate(...at)
  return painted(geometry, paint, { at: DESK_AT, tilt: DESK_TILT })
}

function painted(source: BufferGeometry, paint: string, { at, tilt = 0 }: Placing) {
  const geometry = source.index ? source.toNonIndexed() : source
  if (tilt) geometry.rotateX(tilt)
  geometry.translate(at[0], at[1] - HALF_HEIGHT, at[2])
  const { r, g, b } = new Color(paint)
  const corners = geometry.attributes.position.count
  const colors = Array.from({ length: corners }, () => [r, g, b]).flat()
  geometry.setAttribute("color", new Float32BufferAttribute(colors, 3))
  return geometry
}

function starGeometry() {
  const shape = new Shape()
  for (let corner = 0; corner < STAR_POINTS * 2; corner++) {
    const radius = corner % 2 === 0 ? STAR_RADIUS : STAR_RADIUS * STAR_WAIST
    const angle = (corner * Math.PI) / STAR_POINTS + Math.PI / 2
    const x = Math.cos(angle) * radius
    const y = Math.sin(angle) * radius
    if (corner === 0) shape.moveTo(x, y)
    else shape.lineTo(x, y)
  }
  shape.closePath()
  const star = new ExtrudeGeometry(shape, {
    depth: 0.04,
    bevelSize: 0.02,
    bevelThickness: 0.03,
    bevelSegments: 1,
  })
  return star.rotateX(-Math.PI / 2)
}
