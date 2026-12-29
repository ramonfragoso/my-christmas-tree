import { Box3, type Object3D, Vector3 } from "three"
import { appearance } from "@/wardrobe/appearance"
import { HAIRSTYLES, type Hairstyle } from "@/wardrobe/choices"
import { DanglingChain, type Obstacle } from "./danglingChain"
import { boneNamed } from "./twoBoneSolve"
import type { DanglingTuning } from "./useDanglingTuning"

type HairTunings = { hatTail: DanglingTuning; danglingHair: DanglingTuning }

const HAT_BONES = ["hat_tail_1", "hat_tail_2", "hat_tail_3", "hat_ball", "hat_ball_end"]

const HAT: Hairstyle = "santa_hat"

const HAIR_BONE = /^dangle_(.+)_(\d+)$/

const HEAD_MESH = "head"

const HEAD_MARGIN = 1.15

const BODY_BONES = ["mixamorigSpine2", "mixamorigHips"]

const BODY_RADIUS = 0.2

const FULLY_LOOSE = 1

const LOOSENESS: Partial<Record<Hairstyle, number>> = {
  curly_braids: 0.75,
  surfer: 0.55,
  chanel: 0.45,
  braided_bun: 0.35,
  spiked: 0.3,
  pompadour: 0.25,
}

export class DanglingHair {
  private readonly chains = new Map<Hairstyle, DanglingChain[]>()
  private worn: Hairstyle | null = null

  constructor(model: Object3D, head: Object3D) {
    model.updateMatrixWorld(true)
    const obstacles = [
      headObstacle(model, head),
      ...BODY_BONES.map((name) => ({
        bone: boneNamed(model, name),
        offset: new Vector3(),
        radius: BODY_RADIUS,
      })),
    ]
    const hatBones = HAT_BONES.map((name) => boneNamed(model, name))
    this.chains.set(HAT, [new DanglingChain(hatBones, obstacles, FULLY_LOOSE)])
    for (const [chain, bones] of hairBonesOf(model)) {
      const hair = hairstyleOf(chain)
      const looseness = LOOSENESS[hair] ?? FULLY_LOOSE
      const others = this.chains.get(hair) ?? []
      this.chains.set(hair, [...others, new DanglingChain(bones, obstacles, looseness)])
    }
  }

  update(airborne: boolean, tunings: HairTunings, seconds: number) {
    const { hair } = appearance()
    const chains = this.chains.get(hair) ?? []
    if (hair !== this.worn) {
      this.worn = hair
      for (const chain of chains) chain.startOver()
    }
    const tuning = hair === HAT ? tunings.hatTail : tunings.danglingHair
    for (const chain of chains) chain.update(airborne, tuning, seconds)
  }
}

function headObstacle(model: Object3D, head: Object3D): Obstacle {
  const mesh = model.getObjectByName(HEAD_MESH)
  if (!mesh) throw new Error(`The Player Model has no "${HEAD_MESH}" node; export it again`)
  const box = new Box3().setFromObject(mesh)
  return {
    bone: head,
    offset: head.worldToLocal(box.getCenter(new Vector3())),
    radius: ((box.max.x - box.min.x) / 2) * HEAD_MARGIN,
  }
}

function hairBonesOf(model: Object3D) {
  const chains = new Map<string, Object3D[]>()
  model.traverse((object) => {
    const [, chain, place] = HAIR_BONE.exec(object.name) ?? []
    if (!chain) return
    const bones = chains.get(chain) ?? []
    bones[Number(place) - 1] = object
    chains.set(chain, bones)
  })
  return chains
}

function hairstyleOf(chain: string) {
  const [longest] = HAIRSTYLES.filter(({ id }) => chain.startsWith(`${id}_`)).sort(
    (first, second) => second.id.length - first.id.length,
  )
  if (!longest) throw new Error(`No Hairstyle owns the bones "dangle_${chain}"`)
  return longest.id
}
