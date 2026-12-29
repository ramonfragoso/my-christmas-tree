import type { Mesh, Object3D } from "three"
import type { Appearance } from "./appearance"
import { HAIRSTYLES, OUTFITS, SHOES, type WardrobeChoice } from "./choices"

export type ChoiceKind = "hair" | "outfit" | "shoes"

type Piece = { choice: string; object: Object3D }

const CHOICE_SEPARATOR = "__"

const BODY_PREFIX = "body_"

const ALL_CHOICES = [
  ...HAIRSTYLES.filter((style: WardrobeChoice) => !style.bare).map(({ id }) =>
    choiceNode("hair", id),
  ),
  ...OUTFITS.map(({ id }) => choiceNode("outfit", id)),
  ...SHOES.map(({ id }) => choiceNode("shoes", id)),
]

export class PlayerClothes {
  private readonly pieces: Piece[] = []

  constructor(model: Object3D) {
    model.traverse((object) => {
      const choice = choiceOf(object)
      if (choice && !choiceOf(object.parent)) this.pieces.push({ choice, object })
    })
    const missing = ALL_CHOICES.filter((node) => !this.pieces.some(({ choice }) => choice === node))
    if (missing.length > 0)
      throw new Error(`The Player Model lacks ${missing.join(", ")}; export it again`)
  }

  wear({ hair, outfit, shoes }: Pick<Appearance, "hair" | "outfit" | "shoes">) {
    const worn = [
      choiceNode("hair", hair),
      choiceNode("outfit", outfit),
      choiceNode("shoes", shoes),
    ]
    for (const { choice, object } of this.pieces) object.visible = worn.includes(choice)
  }

  showAll() {
    for (const { object } of this.pieces) object.visible = true
  }

  forEachMesh(kind: ChoiceKind, act: (mesh: Mesh) => void) {
    for (const { choice, object } of this.pieces) {
      if (!choice.startsWith(`${kind}_`)) continue
      object.traverse((part) => {
        if ((part as Mesh).isMesh) act(part as Mesh)
      })
    }
  }
}

export function choiceNode(kind: ChoiceKind, id: string) {
  return `${kind}_${id}`
}

export function isBodyMesh(name: string) {
  return name.split(CHOICE_SEPARATOR)[1]?.startsWith(BODY_PREFIX) ?? false
}

function choiceOf(object: Object3D | null) {
  const [choice, piece] = object?.name.split(CHOICE_SEPARATOR) ?? []
  return piece && ALL_CHOICES.includes(choice) ? choice : null
}
