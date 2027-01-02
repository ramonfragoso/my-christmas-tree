import { Vector3 } from "three"

export const PLAYER_HEIGHT = 1.6

export const playerSpot = {
  feet: new Vector3(),
  shownFeet: new Vector3(),
  velocity: new Vector3(),
  grounded: true,
  hanging: false,
  carrying: false,
  groundHeight: 0,
  lastJumpPeak: 0,
  facing: 0,
  steering: new Vector3(),
}
