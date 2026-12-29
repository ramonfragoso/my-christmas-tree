import type { Prop } from "@/courses/course"

export function propsInGroup(props: readonly Prop[], group: string) {
  return props.flatMap((prop, index) =>
    prop.kind !== "plunger" && prop.groups?.includes(group) ? [index] : [],
  )
}

export function targetsInGroup(props: readonly Prop[], group: string) {
  return propsInGroup(props, group).filter((index) => props[index].kind === "target")
}
