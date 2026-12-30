import { valueStore } from "@/events/valueStore"

export const STAR_MODEL = "/models/stars.glb"

export const STAR_KINDS = ["fivePoint", "sixPoint", "mario", "staryu"] as const

export type StarKind = (typeof STAR_KINDS)[number]

type StarModel = { label: string; part: string; lift: number }

export const STARS: Record<StarKind, StarModel> = {
  fivePoint: { label: "5 Point Star", part: "5_point_star_Baked001", lift: 0 },
  sixPoint: { label: "6 Point Star", part: "6_point_star_Baked001", lift: 0.1 },
  mario: { label: "Mario Star", part: "mariostar_Baked001", lift: 0 },
  staryu: { label: "Staryu", part: "staryu_Baked001", lift: 0 },
}

const FIRST_STAR: StarKind = "fivePoint"

const chosenStar = valueStore<StarKind | null>(FIRST_STAR)

export const listenToStar = chosenStar.listen

export function chosenStarKind() {
  return chosenStar.get()
}

export function useChosenStar() {
  return chosenStar.use()
}

export function toggleStar(kind: StarKind) {
  chosenStar.set(chosenStar.get() === kind ? null : kind)
}
