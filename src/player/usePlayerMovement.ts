import { useFrame } from "@react-three/fiber"
import {
  type RapierRigidBody,
  useAfterPhysicsStep,
  useBeforePhysicsStep,
  useRapier,
} from "@react-three/rapier"
import { useEffect, useMemo, useRef } from "react"
import { MathUtils, type Object3D, Vector3 } from "three"
import { useFollowCamera } from "@/camera/useFollowCamera"
import { jumpArcOf } from "@/jump/jumpArc"
import { useJumpTuning } from "@/jump/useJumpTuning"
import type { LedgeRays } from "@/ledges/ledgeProbe"
import { useLedgeHandsTuning } from "@/ledges/useLedgeHandsTuning"
import { useLedgeTuning } from "@/ledges/useLedgeTuning"
import { useLevelBounceTuning } from "@/levelBounce/useLevelBounceTuning"
import { aimState } from "@/throwing/aimState"
import { useAimTuning } from "@/throwing/useAimTuning"
import { READ_INPUT_PRIORITY } from "@/world/physicsSettings"
import { createSceneRay, SCENERY_BUT_LEVELS, solidScenery } from "@/world/sceneQueries"
import { createOrbitView, turnOrbit } from "./orbitView"
import {
  type CharacterController,
  createPlayerMotion,
  type MotionInput,
  stepPlayerMotion,
} from "./playerMotion"
import { holdPlayer, isPlayerFrozen, playerSpawn } from "./playerSpawn"
import { playerSpot } from "./playerSpot"
import { usePlayerControls } from "./usePlayerControls"
import { usePlayerTuning } from "./usePlayerTuning"
import { useWalkTuning, type WalkTuning } from "./useWalkTuning"

const UP = new Vector3(0, 1, 0)

const SKIN = 0.01

const STAIR_LANDING_WIDTH = 0.2

const STEPS_ONTO_BALLS = false

const STEERING_TILT = 0.1

export function usePlayerMovement() {
  const body = useRef<RapierRigidBody>(null)
  const lookTarget = useRef<Object3D>(null!)
  const view = useRef(createOrbitView(playerSpawn.yaw, playerSpawn.elevation))
  const controller = useRef<CharacterController | null>(null)
  const { world, rapier } = useRapier()
  const readControls = usePlayerControls()
  const tuning = usePlayerTuning()
  const walk = useWalkTuning()
  const jump = useJumpTuning()
  const ledges = useLedgeTuning()
  const hands = useLedgeHandsTuning()
  const bounce = useLevelBounceTuning()
  const aim = useAimTuning()
  const arc = useMemo(() => jumpArcOf(jump), [jump])
  const motion = useMemo(createPlayerMotion, [])
  const rays = useMemo<LedgeRays>(
    () => ({
      down: createSceneRay(rapier),
      wall: createSceneRay(rapier),
      filter: solidScenery(rapier),
      groups: SCENERY_BUT_LEVELS,
    }),
    [rapier],
  )
  const input = useMemo<MotionInput>(
    () => ({
      wish: { direction: new Vector3(), tilt: 0, maxSpeed: 0 },
      jump: { held: false, pressed: false },
      carrying: false,
      facing: 0,
    }),
    [],
  )
  useFollowCamera(lookTarget, view)

  useEffect(() => {
    const created = world.createCharacterController(SKIN)
    controller.current = created
    return () => {
      controller.current = null
      world.removeCharacterController(created)
    }
  }, [world])

  useEffect(() => {
    if (controller.current) configureController(controller.current, walk)
  }, [walk, world])

  useFrame((_, delta) => {
    const controls = readControls(delta)
    turnOrbit(view.current, controls.look)
    const tilt = controls.walk.length()
    input.wish.tilt = tilt
    input.wish.direction
      .set(controls.walk.x, 0, -controls.walk.y)
      .applyAxisAngle(UP, view.current.yaw)
      .normalize()
    input.wish.maxSpeed = MathUtils.lerp(walk.maxWalkSpeed, aim.aimWalkSpeed, aimState.blend)
    input.jump.held = controls.jump.held
    input.jump.pressed ||= controls.jump.pressed
    controls.jump.pressed = false
    input.carrying = playerSpot.carrying
    input.facing = playerSpot.facing
    const steers = tilt >= STEERING_TILT && !isPlayerFrozen()
    if (steers) playerSpot.steering.copy(input.wish.direction)
    else playerSpot.steering.set(0, 0, 0)
  }, READ_INPUT_PRIORITY)

  useBeforePhysicsStep((physicsWorld) => {
    const player = body.current
    const characterController = controller.current
    if (!player || !characterController) return
    if (holdPlayer(player, motion, view.current, input.jump)) return
    configureOnce(characterController, walk)
    stepPlayerMotion(
      motion,
      input,
      {
        walk,
        jump,
        arc,
        ledges,
        hands,
        bounce,
        bodyRadius: tuning.capsuleRadius,
      },
      {
        world: physicsWorld,
        controller: characterController,
        body: player,
        rays,
      },
      physicsWorld.timestep,
      playerSpawn.feet,
    )
  })

  useAfterPhysicsStep(() => {
    const player = body.current
    if (!player) return
    playerSpot.feet.copy(player.translation())
    playerSpot.velocity.copy(motion.velocity)
    playerSpot.grounded = motion.grounded
    playerSpot.hanging = motion.hanging
    playerSpot.lastJumpPeak = motion.lastJumpPeak
    if (motion.grounded || motion.hanging) playerSpot.groundHeight = playerSpot.feet.y
  })

  return { body, lookTarget, tuning }
}

const configured = new WeakSet<CharacterController>()

function configureOnce(controller: CharacterController, walk: WalkTuning) {
  if (configured.has(controller)) return
  configureController(controller, walk)
}

function configureController(controller: CharacterController, walk: WalkTuning) {
  configured.add(controller)
  const steepest = MathUtils.degToRad(walk.maxClimbAngle)
  controller.setMaxSlopeClimbAngle(steepest)
  controller.setMinSlopeSlideAngle(steepest)
  controller.setApplyImpulsesToDynamicBodies(false)
  if (walk.stepHeight > 0) {
    controller.enableAutostep(walk.stepHeight, STAIR_LANDING_WIDTH, STEPS_ONTO_BALLS)
  } else controller.disableAutostep()
  if (walk.snapToGround > 0) controller.enableSnapToGround(walk.snapToGround)
  else controller.disableSnapToGround()
}
