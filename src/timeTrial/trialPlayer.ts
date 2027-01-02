import { cleanName, LONGEST_NAME } from "@/leaderboard/playerName"

const PLAYER_KEPT_AS = "trialPlayer"

const NAME_KEPT_AS = "trialName"

const FESTIVE_NAMES = [
  "Rudolph",
  "Frosty",
  "Blitzen",
  "Comet",
  "Dasher",
  "Prancer",
  "Vixen",
  "Snowball",
  "Tinsel",
  "Jingle",
  "Nutmeg",
  "Mistletoe",
]

const memory = { player: null as string | null, name: null as string | null }

export function knownTrialPlayer() {
  memory.player ??= recall(PLAYER_KEPT_AS)
  return memory.player
}

export function trialPlayer() {
  const known = knownTrialPlayer()
  if (known) return known
  memory.player = crypto.randomUUID()
  keep(PLAYER_KEPT_AS, memory.player)
  return memory.player
}

export function lastName() {
  memory.name ??= cleanName(recall(NAME_KEPT_AS) ?? "") ?? festiveName()
  return memory.name
}

export function keepName(name: string) {
  memory.name = name
  keep(NAME_KEPT_AS, name)
}

function festiveName() {
  const name = FESTIVE_NAMES[Math.floor(Math.random() * FESTIVE_NAMES.length)]
  return name.slice(0, LONGEST_NAME)
}

function recall(key: string) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function keep(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    return
  }
}
