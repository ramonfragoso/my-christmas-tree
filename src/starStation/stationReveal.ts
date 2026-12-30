import { Matrix4, type Object3D, Quaternion, Vector3 } from "three"
import { leaveStagedShot, type StagedPose, stageShot } from "@/camera/stagedShot"
import { playSound } from "@/sound/playSound"
import { burstOfSparkles, glowAround, ringFrom } from "@/sparkles/sparkleBursts"
import { behindStarWipe, cancelStarWipe } from "@/ui/starWipe"
import { setStationsOn } from "./stationPower"

const LIGHTS_AFTER = 750

const STAYS_FOR = 2900

const SHOT_FOV = 38

const SEEN_FROM = new Vector3(1.5, 1.1, 3.4)

const STAR_ABOVE_CENTER = 0.35

const SPARKLES = 40

const UP = new Vector3(0, 1, 0)

const waiting = { timers: [] as number[], running: false }

const target = new Vector3()

const turn = new Quaternion()

const looking = new Matrix4()

export function revealStation(station: Object3D, scale: number, afterwards: () => void) {
  waiting.running = true
  const writePose = (pose: StagedPose) => {
    station.getWorldPosition(target)
    station.getWorldQuaternion(turn)
    pose.position.copy(SEEN_FROM).multiplyScalar(scale).applyQuaternion(turn).add(target)
    pose.turn.setFromRotationMatrix(looking.lookAt(pose.position, target, UP))
    pose.fov = SHOT_FOV
  }
  behindStarWipe(() => {
    stageShot(writePose, 0)
    after(LIGHTS_AFTER, () => lightUp(station, scale))
    after(STAYS_FOR, () =>
      behindStarWipe(() => {
        leaveStagedShot(0)
        waiting.running = false
      }, afterwards),
    )
  })
}

export function stopRevealingStation() {
  waiting.timers.forEach((timer) => window.clearTimeout(timer))
  waiting.timers = []
  if (!waiting.running) return
  waiting.running = false
  cancelStarWipe()
  leaveStagedShot(0)
}

function lightUp(station: Object3D, scale: number) {
  setStationsOn(true)
  playSound("starStation")
  const star = station.getWorldPosition(new Vector3())
  star.y += STAR_ABOVE_CENTER * scale
  glowAround(star, 3.4 * scale, 1.2)
  ringFrom(star, 3 * scale, 0.7)
  burstOfSparkles(star, 0.9 * scale, SPARKLES)
}

function after(milliseconds: number, act: () => void) {
  waiting.timers.push(window.setTimeout(act, milliseconds))
}
