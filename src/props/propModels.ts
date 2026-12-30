import type { Prop } from "@/courses/course"
import { FIRST_STAR, type StarKind } from "@/stars/starKinds"
import { FLOOR_PLANKS } from "@/plungerMachine/machineNodes"
import { PLANK_VARIANTS, type PropKind, WRAPS } from "./propKinds"

export const PROPS_MODEL = "/models/props.glb"

export const CHECKPOINT_MODEL = "/models/checkpoint.glb"

export const ROOM_MATERIALS: Record<string, string> = {
  wood_crate_panels: "double_door_frame",
  plunger_machine_shell: "ground_disc_inner",
  plunger_machine_metal: "ground_spiral_ceiling",
}

const WASHOUT_SHADE = "#aaaaaa"

const DEEP_FOIL_GREEN = "#4f9a3c"

const DOOR_PAINT_SHADE = "#8a8a8a"

export const PART_SHADES: Record<string, string> = {
  target_red: WASHOUT_SHADE,
  target_white: WASHOUT_SHADE,
  plunger_machine_guards: DEEP_FOIL_GREEN,
  wardrobe_doors: DOOR_PAINT_SHADE,
}

export const SEE_THROUGH_PARTS: readonly string[] = ["platform_grille", "corner_platform_grille"]

export type BorrowedPart = { node: string; part: string }

type LookModel = {
  kind: PropKind
  parts: readonly string[]
  colliders: string
  borrowed?: readonly BorrowedPart[]
  face?: string
}

const GIFT_BOX_LOOKS = Object.fromEntries(
  WRAPS.map((wrap) => [
    `gift-box-${wrap}`,
    { kind: "gift-box", parts: [`gift_box_${wrap}`, "gift_box_lace"], colliders: "gift_box" },
  ]),
) as Record<string, LookModel>

const PLANK_LOOKS = Object.fromEntries(
  PLANK_VARIANTS.map((variant) => [
    `plank-${variant}`,
    { kind: "plank", parts: [`plank_${variant}`], colliders: `plank_${variant}` },
  ]),
) as Record<string, LookModel>

export const LOOK_MODELS: Record<string, LookModel> = {
  "wood-crate": {
    kind: "wood-crate",
    parts: ["wood_crate_panels", "wood_crate_frame"],
    colliders: "wood_crate",
  },
  "metal-crate": {
    kind: "metal-crate",
    parts: ["metal_crate_panels", "metal_crate_frame"],
    colliders: "metal_crate",
  },
  ...PLANK_LOOKS,
  platform: {
    kind: "platform",
    parts: ["platform_frame", "platform_grille", "platform_rails"],
    colliders: "platform",
  },
  "corner-platform": {
    kind: "corner-platform",
    parts: ["corner_platform_frame", "corner_platform_grille", "corner_platform_rails"],
    colliders: "corner_platform",
  },
  "candy-cane": { kind: "candy-cane", parts: ["candy_cane"], colliders: "candy_cane" },
  ...GIFT_BOX_LOOKS,
  target: {
    kind: "target",
    parts: ["target_red", "target_white"],
    colliders: "target",
    borrowed: [1, 2, 3].map((leg) => ({ node: `target_leg_${leg}`, part: `plank_${leg}` })),
    face: "target_collider_face",
  },
  "plunger-machine": {
    kind: "plunger-machine",
    parts: ["plunger_machine_shell", "plunger_machine_metal", "plunger_machine_guards"],
    colliders: "plunger_machine",
    borrowed: FLOOR_PLANKS,
  },
  wardrobe: {
    kind: "wardrobe",
    parts: ["wardrobe_frame", "wardrobe_doors", "wardrobe_gold"],
    colliders: "wardrobe",
  },
  checkpoint: {
    kind: "checkpoint",
    parts: ["checkpoint_pole"],
    colliders: "checkpoint",
  },
}

export const STAR_STATION_LOOK = "star-station"

export const LOOKS = [...Object.keys(LOOK_MODELS), STAR_STATION_LOOK]

export const COLLIDER_KEYS: Record<string, readonly string[]> = {
  platform: ["floor", "rail_1", "rail_2"],
  corner_platform: ["floor", "rail_1", "rail_2"],
  target: ["stand"],
  plunger_machine: ["body", "stand"],
  checkpoint: ["base", "pole"],
}

export const BODY_COLLIDER = "body"

export function lookOf(prop: Prop) {
  if (prop.kind === "plank") return `plank-${prop.variant ?? PLANK_VARIANTS[0]}`
  if (prop.kind === "gift-box") return `gift-box-${prop.wrap ?? WRAPS[0]}`
  if (prop.kind === "star") return starLookName(prop.star?.kind ?? FIRST_STAR)
  return prop.kind
}

export function starLookName(kind: StarKind) {
  return `star-${kind}`
}

export function colliderNodesOf(look: string) {
  const prefix = LOOK_MODELS[look].colliders
  const keys = COLLIDER_KEYS[prefix] ?? [BODY_COLLIDER]
  return keys.map((key) => `${prefix}_collider_${key}`)
}
