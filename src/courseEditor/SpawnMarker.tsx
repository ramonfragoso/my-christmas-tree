import type { ThreeEvent } from "@react-three/fiber"
import { MathUtils, type Vector3Tuple } from "three"
import type { Spawn } from "@/courses/course"
import { PLAYER_HEIGHT } from "@/player/playerSpot"
import { pickInScene } from "./piecePicking"
import { AIM_COLOR, SELECTION_COLOR } from "./selectionColor"

const OUTLINE_RADIUS = 0.45

const CAP_SEGMENTS = 4

const RADIAL_SEGMENTS = 12

const ARROW_RADIUS = 0.25

const ARROW_LENGTH = 0.6

const ARROW_SEGMENTS = 12

const IDLE_COLOR = "#5fd38d"

const SELECTED_COLOR = SELECTION_COLOR

const CAPSULE_CENTER: Vector3Tuple = [0, PLAYER_HEIGHT / 2, 0]

const ARROW_AHEAD: Vector3Tuple = [0, PLAYER_HEIGHT / 2, -(OUTLINE_RADIUS + ARROW_LENGTH / 2)]

const ARROW_POINTING_AHEAD: Vector3Tuple = [-Math.PI / 2, 0, 0]

type SpawnMarkerProps = { spawn: Spawn; selected: boolean; aimed: boolean }

export function SpawnMarker({ spawn, selected, aimed }: SpawnMarkerProps) {
  const color = selected ? SELECTED_COLOR : aimed ? AIM_COLOR : IDLE_COLOR

  return (
    <group
      position={spawn.position}
      rotation={[0, MathUtils.degToRad(spawn.yaw), 0]}
      onClick={pickSpawn}
    >
      <mesh position={CAPSULE_CENTER}>
        <capsuleGeometry
          args={[OUTLINE_RADIUS, PLAYER_HEIGHT - OUTLINE_RADIUS * 2, CAP_SEGMENTS, RADIAL_SEGMENTS]}
        />
        <meshBasicMaterial color={color} wireframe />
      </mesh>
      <mesh position={ARROW_AHEAD} rotation={ARROW_POINTING_AHEAD}>
        <coneGeometry args={[ARROW_RADIUS, ARROW_LENGTH, ARROW_SEGMENTS]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </group>
  )
}

function pickSpawn(event: ThreeEvent<MouseEvent>) {
  event.stopPropagation()
  pickInScene("spawn")
}
