import { cancelEntryShot } from "@/entrance/entryShot"
import { resumeGame } from "@/gameFlow/gameFlow"
import { placePlayerAtSpawn } from "@/player/playerSpawn"

export function returnToCheckpoint() {
  resumeGame()
  cancelEntryShot()
  placePlayerAtSpawn()
}
