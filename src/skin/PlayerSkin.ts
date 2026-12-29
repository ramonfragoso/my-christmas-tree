import {
  DoubleSide,
  Float32BufferAttribute,
  Group,
  type Material,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  type Object3D,
  SphereGeometry,
  type Texture,
  Vector3,
} from "three"
import type { NodeMaterial } from "three/webgpu"
import { keyLight } from "@/lights/keyLight"
import { isBodyMesh } from "@/wardrobe/PlayerClothes"
import {
  createSkinColors,
  deriveSkinColors,
  SKIN_COLOR_INPUTS,
  type SkinColorInput,
} from "./skinColors"
import { createSkinMaterials } from "./skinMaterials"
import { buildSkinNodes, SPHERE_NORMALS_FLAG } from "./skinNodes"
import { createSkinRamp, paintSkinRamp } from "./skinRamp"
import {
  copySkinSettings,
  DEFAULT_SKIN_SETTINGS,
  type SkinMode,
  type SkinSettings,
  type SkinView,
  WARM_ZONE_IDS,
} from "./skinSettings"
import { createSkinUniforms, showSkinSettings, showSkinView } from "./skinUniforms"

const HEAD_MESHES = ["head", "ears"]

const HEAD_MESH = "head"

const HEAD_BONE = "mixamorigHead"

const AO_ATTRIBUTE = "color"

const AO_ITEM_SIZE = 4

const UNOCCLUDED = 1

const GIZMO_COLOR = "#ff5fa2"

const GIZMO_WIDTH_SEGMENTS = 16

const GIZMO_HEIGHT_SEGMENTS = 10

export type SkinSettingsPatch = Partial<SkinSettings>

export class PlayerSkin {
  private readonly uniforms = createSkinUniforms()
  private readonly colors = createSkinColors()
  private readonly ramp = createSkinRamp()
  private readonly materials: Record<SkinMode, NodeMaterial>
  private readonly meshes: Mesh[]
  private readonly gizmos = new Group()
  private readonly gizmoMaterial = new MeshBasicMaterial({ color: GIZMO_COLOR, wireframe: true })
  private readonly gizmoGeometry = new SphereGeometry(
    1,
    GIZMO_WIDTH_SEGMENTS,
    GIZMO_HEIGHT_SEGMENTS,
  )
  private readonly listeners = new Set<() => void>()
  private readonly spot = new Vector3()
  private readonly headBone: Object3D | null
  private readonly restHeadInverse = new Matrix4()
  private readonly headMotion = new Matrix4()
  private readonly inModel = new Matrix4()
  private settings = copySkinSettings(DEFAULT_SKIN_SETTINGS)
  private colorInput: SkinColorInput = SKIN_COLOR_INPUTS[0]
  private view: SkinView = "final"
  private showingAO = false

  constructor(
    private readonly model: Object3D,
    private readonly headCenter: Vector3,
  ) {
    this.meshes = skinMeshesOf(model)
    const original = this.meshes[0]?.material as (Material & { map?: Texture | null }) | undefined
    const nodes = buildSkinNodes(this.uniforms, original?.map ?? null)
    this.materials = createSkinMaterials(
      this.uniforms,
      nodes,
      this.ramp,
      original?.side ?? DoubleSide,
    )
    for (const mesh of this.meshes) {
      ensureAmbientOcclusion(mesh)
      mesh.userData[SPHERE_NORMALS_FLAG] = mesh.name === HEAD_MESH
    }
    this.gizmos.name = "skinZoneGizmos"
    this.gizmos.visible = false
    for (const id of WARM_ZONE_IDS) {
      const gizmo = new Mesh(this.gizmoGeometry, this.gizmoMaterial)
      gizmo.name = id
      this.gizmos.add(gizmo)
    }
    this.gizmos.matrixAutoUpdate = false
    model.add(this.gizmos)
    model.updateWorldMatrix(true, true)
    this.headBone = model.getObjectByName(HEAD_BONE) ?? null
    if (this.headBone) this.restHeadInverse.copy(this.headInModel(this.headBone)).invert()
    this.show()
  }

  get skinColor() {
    return this.settings.skinColor
  }

  getSkinSettings(): SkinSettings {
    return copySkinSettings(this.settings)
  }

  applySkinSettings(patch: SkinSettingsPatch) {
    this.settings = copySkinSettings({ ...this.settings, ...patch })
    this.show()
    this.tellListeners()
  }

  setSkinColor(hex: string) {
    this.applySkinSettings({ skinColor: hex })
  }

  setColorInput(input: SkinColorInput) {
    if (this.colorInput === input) return
    this.colorInput = input
    this.show()
  }

  setView(view: SkinView) {
    this.view = view
    this.showView()
  }

  showAO(shown: boolean) {
    this.showingAO = shown
    this.showView()
  }

  showZoneGizmos(shown: boolean) {
    this.gizmos.visible = shown
  }

  subscribe(listener: () => void) {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  update() {
    this.model.updateWorldMatrix(true, false)
    this.followHead()
    this.uniforms.headCenter.value.copy(
      this.model.localToWorld(
        this.spot
          .copy(this.headCenter)
          .add(vectorOf(this.settings.headCenterOffset))
          .applyMatrix4(this.headMotion),
      ),
    )
    WARM_ZONE_IDS.forEach((id, index) => {
      const zone = this.settings.zones[id]
      this.uniforms.zones[index].center.value.copy(
        this.model.localToWorld(this.spot.fromArray(zone.position).applyMatrix4(this.headMotion)),
      )
    })
    this.uniforms.towardKeyLight.value.copy(keyLight.towardLight)
  }

  dispose() {
    for (const material of Object.values(this.materials)) material.dispose()
    this.ramp.dispose()
    this.gizmoGeometry.dispose()
    this.gizmoMaterial.dispose()
  }

  private followHead() {
    if (!this.headBone) return
    this.headBone.updateWorldMatrix(true, false)
    this.headMotion.copy(this.headInModel(this.headBone)).multiply(this.restHeadInverse)
    this.gizmos.matrix.copy(this.headMotion)
  }

  private headInModel(bone: Object3D) {
    return this.inModel.copy(this.model.matrixWorld).invert().multiply(bone.matrixWorld)
  }

  private show() {
    const colors = deriveSkinColors(this.colors, this.settings, this.colorInput)
    showSkinSettings(this.uniforms, this.settings, colors)
    paintSkinRamp(
      this.ramp,
      this.settings,
      this.uniforms.shadowRatio.value,
      this.uniforms.terminatorRatio.value,
    )
    const material = this.materials[this.settings.mode]
    for (const mesh of this.meshes) mesh.material = material
    WARM_ZONE_IDS.forEach((id, index) => {
      const zone = this.settings.zones[id]
      const gizmo = this.gizmos.children[index]
      gizmo.position.fromArray(zone.position)
      gizmo.scale.setScalar(zone.radius)
    })
  }

  private showView() {
    showSkinView(this.uniforms, this.showingAO ? "AO only" : this.view)
  }

  private tellListeners() {
    for (const listener of this.listeners) listener()
  }
}

const offset = new Vector3()

function vectorOf(tuple: SkinSettings["headCenterOffset"]) {
  return offset.fromArray(tuple)
}

function skinMeshesOf(model: Object3D) {
  const meshes: Mesh[] = []
  model.traverse((object) => {
    const mesh = object as Mesh
    if (mesh.isMesh && (HEAD_MESHES.includes(mesh.name) || isBodyMesh(mesh.name))) meshes.push(mesh)
  })
  return meshes
}

function ensureAmbientOcclusion(mesh: Mesh) {
  const geometry = mesh.geometry
  if (geometry.hasAttribute(AO_ATTRIBUTE)) return
  const count = geometry.attributes.position.count
  geometry.setAttribute(
    AO_ATTRIBUTE,
    new Float32BufferAttribute(
      new Float32Array(count * AO_ITEM_SIZE).fill(UNOCCLUDED),
      AO_ITEM_SIZE,
    ),
  )
}
