export const SONG_ORDERS = ["inOrder", "random", "repeat"] as const

export type SongOrder = (typeof SONG_ORDERS)[number]

export function orderAfter(order: SongOrder) {
  return SONG_ORDERS[(SONG_ORDERS.indexOf(order) + 1) % SONG_ORDERS.length]
}

export function createSongPicker(count: number) {
  const unheard: number[] = []
  const heard: number[] = []

  function drawUnheard(current: number) {
    const others = unheard.filter((song) => song !== current)
    const choices = others.length > 0 ? others : everyOther(current)
    const drawn = choices[Math.floor(Math.random() * choices.length)]
    unheard.splice(0, unheard.length, ...choices.filter((song) => song !== drawn))
    return drawn
  }

  function everyOther(current: number) {
    return Array.from({ length: count }, (_, song) => song).filter((song) => song !== current)
  }

  return {
    startAgain() {
      unheard.length = 0
      heard.length = 0
    },
    after(current: number, order: SongOrder) {
      if (order !== "random") return (current + 1) % count
      heard.push(current)
      return drawUnheard(current)
    },
    before(current: number, order: SongOrder) {
      const lastHeard = order === "random" ? heard.pop() : undefined
      return lastHeard ?? (current - 1 + count) % count
    },
  }
}
