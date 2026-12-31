import { SONG_ORDERS, type SongOrder } from "./songOrder"

export type JukeboxChoices = { paused: boolean; order: SongOrder }

const KEPT_AS = "jukebox"

const DEFAULT_CHOICES: JukeboxChoices = { paused: false, order: "inOrder" }

export function keepJukeboxChoices(choices: JukeboxChoices) {
  try {
    localStorage.setItem(KEPT_AS, JSON.stringify(choices))
  } catch {
    return
  }
}

export function keptJukeboxChoices(): JukeboxChoices {
  try {
    const kept = JSON.parse(localStorage.getItem(KEPT_AS) ?? "{}") as Partial<JukeboxChoices>
    return {
      paused: kept.paused === true,
      order: SONG_ORDERS.find((order) => order === kept.order) ?? DEFAULT_CHOICES.order,
    }
  } catch {
    return DEFAULT_CHOICES
  }
}
