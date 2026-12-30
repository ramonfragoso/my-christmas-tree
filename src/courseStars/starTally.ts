import type { Prop } from "@/courses/course"
import { valueStore } from "@/events/valueStore"
import type { StarKind } from "@/stars/starKinds"

export type StarTally = { found: number; total: number; kinds: readonly StarKind[] }

const store = valueStore<StarTally | null>(null)

export const starTally = store.get

export const useStarTally = store.use

export const setStarTally = store.set

export function tallyOf(props: readonly Prop[], collected: ReadonlySet<string>): StarTally | null {
  const stars = props.flatMap(({ star }) => (star ? [star] : []))
  if (stars.length === 0) return null
  const found = stars.filter(({ id }) => collected.has(id))
  return {
    found: found.length,
    total: stars.length,
    kinds: [...new Set(found.map(({ kind }) => kind))],
  }
}

export function allFound(tally: StarTally | null) {
  return tally !== null && tally.found === tally.total
}
