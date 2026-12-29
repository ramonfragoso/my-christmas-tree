import {
  type BufferGeometry,
  type Camera,
  type ColorRepresentation,
  DoubleSide,
  Group,
  Mesh,
  SphereGeometry,
  type ToneMapping,
  Vector3,
} from "three"
import { MeshBasicNodeMaterial } from "three/webgpu"
import { fadeWithPlayer } from "@/nearFade/nearFade"
import { blinkWhenDue, createBlinking, eyeOpenness, queueBlink } from "./faceBlinks"
import {
  EFFECT_ONLY_ITS_TOGGLE_CHANGES,
  type Expression,
  type ExpressionName,
  EXPRESSIONS,
  FACE_EFFECTS,
  type FaceEffect,
  type MouthShape,
  mouthIndex,
  PARTS_POPPED_BY,
  STARTING_EFFECTS,
  STARTING_EXPRESSION,
} from "./faceExpressions"
import { createFaceLook, followCamera, glanceWhenIdle, type LookMode, lookToward } from "./faceLook"
import { createFacePatch } from "./facePatch"
import {
  FACE_PARTS,
  type FacePart,
  type FacePartId,
  type FacePlacement,
  type FacePlacements,
  SHADER_UNIT,
} from "./faceParts"
import { shadeFacePart } from "./faceShaders"
import { canCompensate, compensate, createToneCompensation } from "./faceToneCompensation"
import { createFaceUniforms, EXPRESSION_UNIFORMS, effectUniform } from "./faceUniforms"

type FacePartView = {
  part: FacePart
  pivot: Group
  mesh: Mesh<BufferGeometry, MeshBasicNodeMaterial>
  placement: FacePlacement
  motion: { pitch: number; scale: number }
}

type LookTarget = { x: number; y: number }

const PROTOTYPE_FRAMES_PER_SECOND = 60

const EXPRESSION_EASE = 0.18

const EFFECT_EASE = 0.25

const LOOK_EASE = 0.12

const POP_EASE = 0.2

const POPPED_SCALE = 0.4

const EFFECT_SNAP = 0.01

const BLINK_BROW_DIP = 0.02

const SWEAT_SLIDE_SPEED = 0.35

const SWEAT_SLIDE_PITCH = 0.06

const ANGER_THROB_SPEED = 9

const ANGER_THROB_SIZE = 0.12

const ANGER_THROB_SHARPNESS = 6

const THROBBING_PART: FacePartId = "anger"

const SLIDING_PART: FacePartId = "sweat"

const POPPED_BY_MOUTH: FacePartId = "mouth"

const BROWS: readonly FacePartId[] = ["browL", "browR"]

const PIVOT_ORDER = "YXZ"

const GUIDE_COLOR = "#3ddc84"

const GUIDE_WIDTH_SEGMENTS = 24

const GUIDE_HEIGHT_SEGMENTS = 16

const UNIT_HEAD = 1

const FOLLOWING_TONE_MAPPING = 0

export function easeFor(perFrame: number, seconds: number) {
  return 1 - Math.pow(1 - perFrame, seconds * PROTOTYPE_FRAMES_PER_SECOND)
}

export class AnimeFace {
  readonly root = new Group()
  private readonly uniforms = createFaceUniforms()
  private readonly views: FacePartView[]
  private readonly viewOf: Record<FacePartId, FacePartView>
  private readonly headGuide: Mesh<SphereGeometry, MeshBasicNodeMaterial>
  private readonly blinking = createBlinking()
  private readonly look = createFaceLook()
  private readonly effects = { ...STARTING_EFFECTS }
  private readonly listeners = new Set<() => void>()
  private readonly cameraSpot = new Vector3()
  private readonly toneCompensation = createToneCompensation()
  private followsToneMapping = true
  private goal: Expression = EXPRESSIONS[STARTING_EXPRESSION]
  private shownExpression: ExpressionName = STARTING_EXPRESSION
  private shownMouth: MouthShape = EXPRESSIONS[STARTING_EXPRESSION].mouth
  private browY = EXPRESSIONS[STARTING_EXPRESSION].browY
  private floatAll = 0
  private time = 0
  private autoBlinking = true
  private lookMode: LookMode = "glances"

  constructor() {
    this.root.name = "animeFace"
    this.views = FACE_PARTS.map((part) => this.createPartView(part))
    this.viewOf = Object.fromEntries(this.views.map((view) => [view.part.id, view])) as Record<
      FacePartId,
      FacePartView
    >
    this.headGuide = createHeadGuide()
    this.root.add(this.headGuide)
  }

  get expression() {
    return this.shownExpression
  }

  get mouth() {
    return this.shownMouth
  }

  get placements(): FacePlacements {
    const entries = this.views.map((view) => [view.part.id, { ...view.placement }])
    return Object.fromEntries(entries) as FacePlacements
  }

  isOn(effect: FaceEffect) {
    return this.effects[effect]
  }

  subscribe(listener: () => void) {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  setExpression(name: ExpressionName) {
    this.shownExpression = name
    this.goal = EXPRESSIONS[name]
    this.showMouth(this.goal.mouth)
    for (const effect of FACE_EFFECTS) {
      if (effect === EFFECT_ONLY_ITS_TOGGLE_CHANGES) continue
      this.switchEffect(effect, this.goal.effects.includes(effect))
    }
    this.tellListeners()
  }

  setMouth(shape: MouthShape) {
    this.showMouth(shape)
    this.tellListeners()
  }

  setEffect(effect: FaceEffect, on: boolean) {
    this.switchEffect(effect, on)
    this.tellListeners()
  }

  blink() {
    queueBlink(this.blinking, this.time)
  }

  setAutoBlink(on: boolean) {
    this.autoBlinking = on
  }

  setLook(target: LookTarget) {
    lookToward(this.look, target.x, target.y, this.time)
  }

  setLookMode(mode: LookMode) {
    this.lookMode = mode
  }

  setPlacement(id: FacePartId, placement: FacePlacement) {
    const view = this.viewOf[id]
    const reshaped =
      view.placement.size !== placement.size || view.placement.float !== placement.float
    Object.assign(view.placement, placement)
    if (reshaped) this.reshape(view)
  }

  setFloatAll(floatAll: number) {
    if (this.floatAll === floatAll) return
    this.floatAll = floatAll
    for (const view of this.views) this.reshape(view)
  }

  setBrowWeight(weight: number) {
    this.uniforms.browWeight.value = weight
  }

  setIrisColor(irisColor: ColorRepresentation) {
    this.uniforms.iris.value.set(irisColor)
  }

  setBlushColor(blushColor: ColorRepresentation) {
    this.uniforms.blushColor.value.set(blushColor)
  }

  setHeadFit(center: Vector3, radius: number) {
    this.root.position.copy(center)
    this.root.scale.setScalar(radius)
  }

  followToneMapping(follows: boolean, toneMapping: ToneMapping, exposure: number) {
    const compensated = !follows && canCompensate(toneMapping)
    this.toneCompensation.toneMapping.value = compensated ? toneMapping : FOLLOWING_TONE_MAPPING
    this.toneCompensation.exposure.value = exposure
    if (this.followsToneMapping === follows) return
    this.followsToneMapping = follows
    for (const view of this.views) {
      view.mesh.material.toneMapped = follows
      view.mesh.material.needsUpdate = true
    }
  }

  showHeadGuide(shown: boolean) {
    this.headGuide.visible = shown
  }

  update(seconds: number, camera: Camera) {
    this.time += seconds
    const now = this.time
    this.uniforms.time.value = now

    if (this.autoBlinking && !this.effects.spiral) blinkWhenDue(this.blinking, now)
    const openness = eyeOpenness(this.blinking, now)
    this.uniforms.blink.value = openness

    const expressionEase = easeFor(EXPRESSION_EASE, seconds)
    for (const key of EXPRESSION_UNIFORMS) {
      const easing = this.uniforms[key]
      easing.value += (this.goal[key] - easing.value) * expressionEase
    }
    this.browY += (this.goal.browY - this.browY) * expressionEase
    this.easeEffects(easeFor(EFFECT_EASE, seconds))

    if (this.lookMode === "camera") this.lookAtCamera(camera, now)
    glanceWhenIdle(this.look, now)
    this.look.smoothed.lerp(this.look.target, easeFor(LOOK_EASE, seconds))
    this.uniforms.look.value.copy(this.look.smoothed)

    for (const brow of BROWS)
      this.viewOf[brow].motion.pitch = this.browY - (1 - openness) * BLINK_BROW_DIP
    this.viewOf[SLIDING_PART].motion.pitch = -((now * SWEAT_SLIDE_SPEED) % 1) * SWEAT_SLIDE_PITCH
    this.viewOf[THROBBING_PART].motion.scale =
      1 +
      ANGER_THROB_SIZE *
        Math.pow(Math.max(0, Math.sin(now * ANGER_THROB_SPEED)), ANGER_THROB_SHARPNESS)
    this.placeParts(easeFor(POP_EASE, seconds))
  }

  dispose() {
    for (const view of this.views) {
      view.mesh.geometry.dispose()
      view.mesh.material.dispose()
    }
    this.headGuide.geometry.dispose()
    this.headGuide.material.dispose()
  }

  private createPartView(part: FacePart): FacePartView {
    const shading = shadeFacePart(part, this.uniforms)
    const material = new MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      forceSinglePass: true,
    })
    material.colorNode = compensate(shading.color, this.toneCompensation)
    material.opacityNode = shading.alpha
    material.toneMapped = this.followsToneMapping
    fadeWithPlayer(material)
    const placement = { ...part.placement }
    const radius = this.patchRadius(placement)
    const mesh = new Mesh(this.patchOf(part, placement, radius), material)
    mesh.name = part.id
    mesh.renderOrder = part.renderOrder
    mesh.castShadow = false
    mesh.receiveShadow = false
    mesh.position.z = radius
    const pivot = new Group()
    pivot.add(mesh)
    this.root.add(pivot)
    return {
      part,
      pivot,
      mesh,
      placement,
      motion: { pitch: 0, scale: 1 },
    }
  }

  private reshape(view: FacePartView) {
    const radius = this.patchRadius(view.placement)
    view.mesh.geometry.dispose()
    view.mesh.geometry = this.patchOf(view.part, view.placement, radius)
    view.mesh.position.z = radius
  }

  private patchRadius(placement: FacePlacement) {
    return UNIT_HEAD + Math.max(0, placement.float + this.floatAll)
  }

  private patchOf(part: FacePart, placement: FacePlacement, radius: number) {
    const unit = SHADER_UNIT * placement.size
    return createFacePatch(part.width * unit, part.height * unit, radius)
  }

  private showMouth(shape: MouthShape) {
    this.shownMouth = shape
    this.uniforms.mouth.value = mouthIndex(shape)
    this.pop(POPPED_BY_MOUTH)
  }

  private switchEffect(effect: FaceEffect, on: boolean) {
    if (this.effects[effect] === on) return
    this.effects[effect] = on
    if (on) for (const id of PARTS_POPPED_BY[effect]) this.pop(id)
  }

  private pop(id: FacePartId) {
    this.viewOf[id].motion.scale = POPPED_SCALE
  }

  private easeEffects(ease: number) {
    for (const effect of FACE_EFFECTS) {
      const goal = this.effects[effect] ? 1 : 0
      const fading = effectUniform(this.uniforms, effect)
      fading.value += (goal - fading.value) * ease
      if (Math.abs(goal - fading.value) < EFFECT_SNAP) fading.value = goal
    }
  }

  private lookAtCamera(camera: Camera, now: number) {
    this.root.updateWorldMatrix(true, false)
    camera.getWorldPosition(this.cameraSpot)
    const toward = this.root.worldToLocal(this.cameraSpot).normalize()
    followCamera(this.look, toward.x, toward.y, now)
  }

  private placeParts(popEase: number) {
    for (const view of this.views) {
      const { placement, motion } = view
      view.pivot.rotation.set(
        -(placement.pitch + motion.pitch),
        placement.yaw,
        placement.roll,
        PIVOT_ORDER,
      )
      if (view.part.id !== THROBBING_PART) motion.scale += (1 - motion.scale) * popEase
      view.mesh.scale.setScalar(motion.scale)
    }
  }

  private tellListeners() {
    for (const listener of this.listeners) listener()
  }
}

function createHeadGuide() {
  const material = new MeshBasicNodeMaterial({ color: GUIDE_COLOR, wireframe: true })
  material.toneMapped = false
  const guide = new Mesh(
    new SphereGeometry(UNIT_HEAD, GUIDE_WIDTH_SEGMENTS, GUIDE_HEIGHT_SEGMENTS),
    material,
  )
  guide.name = "headGuide"
  guide.visible = false
  return guide
}
