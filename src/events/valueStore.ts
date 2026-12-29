import { useSyncExternalStore } from "react"
import { eventChannel } from "./eventChannel"

export function valueStore<Value>(initial: Value) {
  let current = initial
  const changes = eventChannel<Value>()
  const read = () => current
  const readInitial = () => initial

  return {
    get: read,
    listen: changes.listen,
    set(next: Value) {
      if (Object.is(next, current)) return
      current = next
      changes.emit(next)
    },
    use: () => useSyncExternalStore(changes.listen, read, readInitial),
  }
}
