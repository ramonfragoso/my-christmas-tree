import type { Vector3 } from "three"

export class CarrySway {
  private forward = 0
  private sideways = 0
  private following = false

  rest() {
    this.following = false
  }

  steady(spotBesidePlayer: Vector3, swayTime: number, seconds: number) {
    const share = this.following && swayTime > 0 ? 1 - Math.exp(-seconds / swayTime) : 1
    this.following = true
    this.sideways += (spotBesidePlayer.x - this.sideways) * share
    this.forward += (spotBesidePlayer.z - this.forward) * share
    spotBesidePlayer.x = this.sideways
    spotBesidePlayer.z = this.forward
    return spotBesidePlayer
  }
}
